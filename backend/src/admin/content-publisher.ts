import { ConflictException } from "@nestjs/common";
import type { PoolClient } from "pg";
import { z } from "zod";
import { bodySchemas } from "./content-schema";

export interface ContentRecord {
  id: string;
  kind: string;
  slug: string;
  title: string;
  summary: string;
  body: Record<string, unknown>;
  status: string;
  revision: number;
  authorId: string | null;
  reviewedBy: string | null;
  publishedVersion: number | null;
}

export async function publishContent(
  client: PoolClient,
  record: ContentRecord,
  actorId: string,
) {
  await client.query("SELECT pg_advisory_xact_lock(10482,11)");
  const mediaIds = Array.isArray(record.body.mediaIds)
    ? record.body.mediaIds
    : [];
  if (mediaIds.length) {
    const media = await client.query(
      "SELECT id FROM mam_han.admin_media WHERE id=ANY($1::uuid[])",
      [mediaIds],
    );
    if (media.rows.length !== new Set(mediaIds).size)
      throw new ConflictException({
        code: "MEDIA_MISSING",
        message: "Referenced images must exist.",
      });
  }
  let version = (record.publishedVersion ?? 0) + 1;
  if (record.kind === "lesson") {
    const body = bodySchemas.lesson.parse(record.body);
    const {
      rows: [existing],
    } = await client.query<{ current_version: number }>(
      "SELECT current_version FROM mam_han.lessons WHERE id=$1 FOR UPDATE",
      [record.slug],
    );
    version = Math.max(version, (existing?.current_version ?? 0) + 1);
    const targetIds = [
      ...new Set(body.exercises.map((exercise) => exercise.reviewTargetId)),
    ];
    const { rows: targets } = await client.query<{ id: string }>(
      "SELECT id FROM mam_han.review_targets WHERE id=ANY($1::text[])",
      [targetIds],
    );
    if (targets.length !== targetIds.length)
      throw new ConflictException({
        code: "MISSING_TARGET",
        message: "Choose existing knowledge targets for every exercise.",
      });
    if (body.prerequisiteId === record.slug)
      throw new ConflictException({
        code: "CURRICULUM_CYCLE",
        message: "A lesson cannot depend on itself.",
      });
    if (body.prerequisiteId) {
      const {
        rows: [graph],
      } = await client.query<{ exists: boolean; cycle: boolean }>(
        `
     WITH RECURSIVE chain AS (
       SELECT id,prerequisite_id,ARRAY[id] AS path FROM mam_han.lessons WHERE id=$1
       UNION ALL SELECT l.id,l.prerequisite_id,c.path||l.id FROM mam_han.lessons l JOIN chain c ON l.id=c.prerequisite_id WHERE NOT l.id=ANY(c.path)
     ) SELECT EXISTS(SELECT 1 FROM chain) AS exists,EXISTS(SELECT 1 FROM chain WHERE id=$2) AS cycle
   `,
        [body.prerequisiteId, record.slug],
      );
      if (!graph.exists || graph.cycle)
        throw new ConflictException({
          code: "CURRICULUM_CYCLE",
          message: "The prerequisite is missing or creates a cycle.",
        });
    }
    const position = await client.query(
      "SELECT 1 FROM mam_han.lessons WHERE position=$1 AND id<>$2",
      [body.position, record.slug],
    );
    if (position.rows.length)
      throw new ConflictException({
        code: "POSITION_EXISTS",
        message: "Another lesson uses this position.",
      });
    await client.query(
      `INSERT INTO mam_han.lessons(id,title,summary,position,prerequisite_id,current_version) VALUES($1,$2,$3,$4,$5,$6)
    ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,summary=EXCLUDED.summary,position=EXCLUDED.position,prerequisite_id=EXCLUDED.prerequisite_id,current_version=EXCLUDED.current_version,retired_at=NULL`,
      [
        record.slug,
        record.title,
        record.summary,
        body.position,
        body.prerequisiteId,
        version,
      ],
    );
    await client.query(
      // Thẻ từ mới (intro) không sửa trong CMS: mang sang từ phiên bản trước để không mất.
      `INSERT INTO mam_han.lesson_versions(lesson_id,version,pass_percent,source,title,summary,intro)
    SELECT $1,$2,$3,$4,$5,$6,COALESCE((SELECT intro FROM mam_han.lesson_versions WHERE lesson_id=$1 ORDER BY version DESC LIMIT 1),'[]'::jsonb)`,
      [
        record.slug,
        version,
        body.passPercent,
        body.source,
        record.title,
        record.summary,
      ],
    );
    const exercises = body.exercises.map((exercise, index) => ({
      position: index + 1,
      type: exercise.type,
      prompt: exercise.prompt,
      cue: exercise.cue,
      public_config: exercise.stage
        ? { options: exercise.options, stage: exercise.stage }
        : { options: exercise.options },
      private_rubric: {
        answer: exercise.expected,
        feedback: exercise.feedback,
      },
      target: exercise.reviewTargetId,
      skill: exercise.skill,
    }));
    await client.query(
      `INSERT INTO mam_han.exercises(lesson_id,lesson_version,position,type,prompt,cue,public_config,private_rubric,review_target_id,skill)
    SELECT $1,$2,x.position,x.type,x.prompt,x.cue,x.public_config,x.private_rubric,x.target,x.skill
    FROM jsonb_to_recordset($3::jsonb) AS x(position smallint,type text,prompt text,cue text,public_config jsonb,private_rubric jsonb,target text,skill text)`,
      [record.slug, version, JSON.stringify(exercises)],
    );
  } else if (record.kind === "character" || record.kind === "vocabulary") {
    const body = bodySchemas.vocabulary.parse(
      Object.fromEntries(
        Object.entries(record.body).filter(
          ([key]) => !["radical", "strokeSource"].includes(key),
        ),
      ),
    );
    await client.query(
      "INSERT INTO mam_han.review_targets(id,glyph,pinyin,meaning_vi,meaning_en,traditional_glyph) VALUES($1,$2,$3,$4,$5,$6)",
      [
        `${record.id}:v${version}`,
        body.glyph,
        body.pinyin,
        body.meaningVi,
        body.meaningEn,
        body.traditional || null,
      ],
    );
  } else if (record.kind === "curriculum") {
    const body = bodySchemas.curriculum.parse(record.body);
    const ids = body.chapters.flatMap((chapter) => chapter.lessonIds);
    if (new Set(ids).size !== ids.length)
      throw new ConflictException({
        code: "DUPLICATE_LESSON",
        message: "A lesson may appear once in this curriculum.",
      });
    const { rows } = await client.query(
      "SELECT id FROM mam_han.lessons WHERE id=ANY($1::text[]) AND retired_at IS NULL",
      [ids],
    );
    if (rows.length !== ids.length)
      throw new ConflictException({
        code: "MISSING_LESSON",
        message: "The curriculum contains missing or retired lessons.",
      });
  } else if (record.kind === "exercise") {
    const body = record.body as z.infer<typeof bodySchemas.exercise>;
    if (
      !(
        await client.query("SELECT 1 FROM mam_han.review_targets WHERE id=$1", [
          body.reviewTargetId,
        ])
      ).rows.length
    )
      throw new ConflictException({
        code: "MISSING_TARGET",
        message: "The knowledge target does not exist.",
      });
  }
  await client.query(
    "INSERT INTO mam_han.admin_content_versions(content_id,version,title,summary,body,published_by) VALUES($1,$2,$3,$4,$5,$6)",
    [
      record.id,
      version,
      record.title,
      record.summary,
      JSON.stringify(record.body),
      actorId,
    ],
  );
  await client.query(
    "UPDATE mam_han.admin_content SET status='published',published_version=$2,revision=revision+1,scheduled_at=NULL,scheduled_by=NULL,updated_at=now() WHERE id=$1",
    [record.id, version],
  );
  return version;
}
