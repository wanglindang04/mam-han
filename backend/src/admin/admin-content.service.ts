import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { DatabaseService } from "../database/database.service";
import type { Principal } from "../identity/session";
import {
  audit,
  pageSchema,
  paginated,
  parse,
  reasonSchema,
  stale,
} from "./admin-common";
import {
  contentInput,
  bodySchemas,
  contentKinds,
  states,
  type ContentInput,
} from "./content-schema";
import { publishContent, type ContentRecord } from "./content-publisher";

const columns = `c.id,c.kind,c.slug,c.title,c.summary,c.status,c.body,c.revision,c.published_version AS "publishedVersion",c.author_id AS "authorId",c.reviewed_by AS "reviewedBy",c.scheduled_at AS "scheduledAt",c.updated_at AS "updatedAt"`;
function payload(value: unknown) {
  const meta = parse(contentInput, value);
  const body = parse(
    bodySchemas[meta.kind] as z.ZodType<Record<string, unknown>>,
    meta.body,
  );
  return { ...meta, body } as ContentInput;
}
function conflict(error: unknown): never {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "23505"
  )
    throw new ConflictException({
      code: "SLUG_EXISTS",
      message: "This slug already exists.",
    });
  throw error;
}

@Injectable()
export class AdminContentService {
  constructor(private readonly db: DatabaseService) {}
  async list(query: unknown) {
    const input = parse(
      pageSchema.extend({
        kind: z.enum(contentKinds).optional(),
        status: z.enum(states).optional(),
      }),
      query,
    );
    const { rows } = await this.db.query(
      `SELECT c.id,c.kind,c.slug,c.title,c.summary,c.status,c.revision,c.published_version AS "publishedVersion",c.updated_at AS "updatedAt",u.display_name AS author,count(*) OVER() AS total FROM mam_han.admin_content c LEFT JOIN mam_han.users u ON u.id=c.author_id WHERE ($1::text IS NULL OR c.kind=$1) AND ($2::text IS NULL OR c.status=$2) AND (c.title ILIKE $3 OR c.slug ILIKE $3) ORDER BY c.updated_at DESC,c.id LIMIT $4 OFFSET $5`,
      [
        input.kind ?? null,
        input.status ?? null,
        `%${input.q}%`,
        input.pageSize,
        (input.page - 1) * input.pageSize,
      ],
    );
    return paginated(rows, input.page, input.pageSize);
  }
  async detail(id: string) {
    const {
      rows: [record],
    } = await this.db.query<ContentRecord>(
      `SELECT ${columns},u.display_name AS author,r.display_name AS reviewer FROM mam_han.admin_content c LEFT JOIN mam_han.users u ON u.id=c.author_id LEFT JOIN mam_han.users r ON r.id=c.reviewed_by WHERE c.id=$1`,
      [id],
    );
    if (!record) throw new NotFoundException();
    const { rows: versions } = await this.db.query(
      'SELECT version,title,summary,body,published_at AS "publishedAt" FROM mam_han.admin_content_versions WHERE content_id=$1 ORDER BY version DESC LIMIT 50',
      [id],
    );
    const { rows: reviewNotes } = await this.db.query(
      "SELECT a.action,a.reason,a.created_at AS \"createdAt\",u.display_name AS reviewer FROM mam_han.admin_audit a LEFT JOIN mam_han.users u ON u.id=a.actor_id WHERE a.entity_type='content' AND a.entity_id=$1 AND a.action IN('content.approve','content.request_changes','content.schedule_failed') ORDER BY a.id DESC LIMIT 20",
      [id],
    );
    return { ...record, versions, reviewNotes };
  }
  async create(actor: Principal, input: unknown) {
    const checked = payload(input);
    try {
      return await this.db.transaction((client) =>
        this.insert(client, actor, checked),
      );
    } catch (error) {
      return conflict(error);
    }
  }
  private async insert(
    client: PoolClient,
    actor: Principal,
    input: ContentInput,
  ) {
    const {
      rows: [record],
    } = await client.query(
      "INSERT INTO mam_han.admin_content(kind,slug,title,summary,body,author_id) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,revision",
      [
        input.kind,
        input.slug,
        input.title,
        input.summary,
        JSON.stringify(input.body),
        actor.id,
      ],
    );
    await audit(
      client,
      actor,
      "content.created",
      "content",
      record.id,
      "Tạo bản nháp mới",
      { kind: input.kind, slug: input.slug },
    );
    return record;
  }
  async update(actor: Principal, id: string, input: unknown) {
    const envelope = parse(
      z
        .object({
          revision: z.number().int().positive(),
          reason: reasonSchema,
          content: contentInput,
        })
        .strict(),
      input,
    );
    const checked = payload(envelope.content);
    return this.db.transaction(async (client) => {
      const record = await this.lock(client, id, envelope.revision);
      if (!["draft", "changes_requested"].includes(record.status))
        throw new ConflictException({
          code: "CONTENT_NOT_EDITABLE",
          message: "Create a new draft before editing.",
        });
      if (
        record.authorId !== actor.id &&
        !actor.permissions.includes("System.Configure")
      )
        throw new ForbiddenException();
      if (checked.kind !== record.kind || checked.slug !== record.slug)
        throw new BadRequestException("Kind and slug are immutable.");
      await client.query(
        "UPDATE mam_han.admin_content SET title=$2,summary=$3,body=$4,status='draft',author_id=$5,reviewed_by=NULL,revision=revision+1,updated_at=now() WHERE id=$1",
        [
          id,
          checked.title,
          checked.summary,
          JSON.stringify(checked.body),
          actor.id,
        ],
      );
      await audit(
        client,
        actor,
        "content.updated",
        "content",
        id,
        envelope.reason,
        { fromRevision: record.revision },
      );
      return { id, revision: record.revision + 1 };
    });
  }
  private async lock(client: PoolClient, id: string, revision: number) {
    const {
      rows: [record],
    } = await client.query<ContentRecord>(
      `SELECT ${columns} FROM mam_han.admin_content c WHERE c.id=$1 FOR UPDATE`,
      [id],
    );
    if (!record) throw new NotFoundException();
    if (record.revision !== revision) throw stale();
    return record;
  }
  async action(actor: Principal, id: string, input: unknown) {
    const value = parse(
      z
        .object({
          revision: z.number().int().positive(),
          action: z.enum([
            "submit",
            "approve",
            "request_changes",
            "fork",
            "publish",
            "schedule",
            "cancel_schedule",
            "retire",
            "delete",
          ]),
          reason: reasonSchema,
          scheduledAt: z.iso.datetime().optional(),
        })
        .strict(),
      input,
    );
    const permission = {
      submit: "Content.Edit",
      approve: "Content.Review",
      request_changes: "Content.Review",
      fork: "Content.Edit",
      publish: "Content.Publish",
      schedule: "Content.Publish",
      cancel_schedule: "Content.Publish",
      retire: "Content.Publish",
      delete: "Content.DeleteDraft",
    }[value.action];
    if (!actor.permissions.includes(permission)) throw new ForbiddenException();
    return this.db.transaction(async (client) => {
      const record = await this.lock(client, id, value.revision);
      if (
        ["submit", "delete"].includes(value.action) &&
        record.authorId !== actor.id &&
        !actor.permissions.includes("System.Configure")
      )
        throw new ForbiddenException();
      let status = record.status;
      if (["approve", "request_changes"].includes(value.action)) {
        if (status !== "in_review")
          throw new ConflictException(
            "Only items awaiting review can be reviewed.",
          );
        if (record.authorId === actor.id)
          throw new ForbiddenException({
            code: "SELF_REVIEW_DENIED",
            message: "An independent reviewer is required.",
          });
        status = value.action === "approve" ? "approved" : "changes_requested";
      } else if (value.action === "submit") {
        if (!["draft", "changes_requested"].includes(status))
          throw new ConflictException("Only a draft can be submitted.");
        status = "in_review";
      } else if (value.action === "fork") {
        if (!["published", "retired"].includes(status))
          throw new ConflictException(
            "Only published or retired items can be forked.",
          );
        status = "draft";
      } else if (value.action === "publish" || value.action === "schedule") {
        if (!["approved", "scheduled"].includes(status) || !record.reviewedBy)
          throw new ConflictException({
            code: "REVIEW_REQUIRED",
            message: "Independent approval is required before publication.",
          });
        if (value.action === "publish") {
          const version = await publishContent(client, record, actor.id);
          await audit(
            client,
            actor,
            "content.published",
            "content",
            id,
            value.reason,
            { version },
          );
          return { id, status: "published", version };
        }
        if (
          !value.scheduledAt ||
          Date.parse(value.scheduledAt) < Date.now() + 60_000 ||
          Date.parse(value.scheduledAt) > Date.now() + 366 * 86400_000
        )
          throw new BadRequestException(
            "Choose a publication time between one minute and one year from now.",
          );
        status = "scheduled";
      } else if (value.action === "cancel_schedule") {
        if (status !== "scheduled")
          throw new ConflictException("This item is not scheduled.");
        status = "approved";
      } else if (value.action === "retire") {
        if (!record.publishedVersion)
          throw new ConflictException("This item has no published version.");
        status = "retired";
        if (record.kind === "lesson")
          await client.query(
            "UPDATE mam_han.lessons SET retired_at=now() WHERE id=$1",
            [record.slug],
          );
      } else {
        if (
          record.publishedVersion ||
          !["draft", "changes_requested"].includes(status)
        )
          throw new ConflictException(
            "Only an unpublished draft can be deleted.",
          );
        await client.query("DELETE FROM mam_han.admin_content WHERE id=$1", [
          id,
        ]);
        await audit(
          client,
          actor,
          "content.deleted",
          "content",
          id,
          value.reason,
        );
        return { id, deleted: true };
      }
      await client.query(
        `UPDATE mam_han.admin_content SET status=$2,revision=revision+1,updated_at=now(),
    author_id=CASE WHEN $3='fork' THEN $4 ELSE author_id END,
    reviewed_by=CASE WHEN $3='approve' THEN $4 WHEN $3 IN ('fork','submit','request_changes') THEN NULL ELSE reviewed_by END,
    scheduled_at=CASE WHEN $3='schedule' THEN $5::timestamptz ELSE NULL END,scheduled_by=CASE WHEN $3='schedule' THEN $4 ELSE NULL END WHERE id=$1`,
        [id, status, value.action, actor.id, value.scheduledAt ?? null],
      );
      await audit(
        client,
        actor,
        `content.${value.action}`,
        "content",
        id,
        value.reason,
        { status },
      );
      return { id, status, revision: record.revision + 1 };
    });
  }
  async import(actor: Principal, input: unknown) {
    const value = parse(
      z
        .object({
          dryRun: z.boolean(),
          idempotencyKey: z.uuid(),
          rows: z.array(z.unknown()).min(1).max(10),
        })
        .strict(),
      input,
    );
    const validated = value.rows.map((row, index) => {
      try {
        return { index, content: payload(row), error: null };
      } catch {
        return {
          index,
          content: null,
          error: "Nội dung hoặc dữ liệu bắt buộc chưa hợp lệ.",
        };
      }
    });
    const duplicates = await this.db.query<{ kind: string; slug: string }>(
      "SELECT kind,slug FROM mam_han.admin_content WHERE slug=ANY($1::text[])",
      [validated.flatMap((row) => (row.content ? [row.content.slug] : []))],
    );
    const seen = new Set(
      duplicates.rows.map((row) => `${row.kind}:${row.slug}`),
    );
    const report = validated.map((row) => {
      const key = row.content ? `${row.content.kind}:${row.content.slug}` : "";
      const duplicate = seen.has(key);
      if (key) seen.add(key);
      return {
        row: row.index + 1,
        valid: !row.error && !duplicate,
        error:
          row.error ??
          (duplicate ? "Slug trùng trong DB hoặc trong tệp." : null),
        title: row.content?.title ?? "",
      };
    });
    if (value.dryRun)
      return { rows: report, valid: report.every((row) => row.valid) };
    const hash = createHash("sha256")
      .update(JSON.stringify(value.rows))
      .digest("hex");
    return this.db.transaction(async (client) => {
      await client.query(
        "SELECT pg_advisory_xact_lock(hashtextextended($1,0))",
        [`${actor.id}:${value.idempotencyKey}`],
      );
      const {
        rows: [previous],
      } = await client.query<{ payload_hash: string; result: unknown }>(
        "SELECT payload_hash,result FROM mam_han.admin_imports WHERE actor_id=$1 AND idempotency_key=$2",
        [actor.id, value.idempotencyKey],
      );
      if (previous) {
        if (previous.payload_hash !== hash)
          throw new ConflictException(
            "Idempotency key was used for another file.",
          );
        return previous.result;
      }
      if (!report.every((row) => row.valid))
        throw new BadRequestException({
          code: "IMPORT_INVALID",
          message: "Fix invalid or duplicate rows before importing.",
        });
      const ids = [];
      for (const row of validated)
        ids.push((await this.insert(client, actor, row.content!)).id);
      const result = { created: ids.length, ids };
      await client.query(
        "INSERT INTO mam_han.admin_imports(actor_id,idempotency_key,payload_hash,result) VALUES($1,$2,$3,$4)",
        [actor.id, value.idempotencyKey, hash, JSON.stringify(result)],
      );
      return result;
    });
  }
  async publishDue() {
    const { rows } = await this.db.query<{
      id: string;
      revision: number;
      scheduled_by: string;
    }>(
      "SELECT id,revision,scheduled_by FROM mam_han.admin_content WHERE status='scheduled' AND scheduled_at<=now() ORDER BY scheduled_at LIMIT 10",
    );
    for (const row of rows) {
      const { rows: permissions } = await this.db.query<{ permission: string }>(
        "SELECT DISTINCT permission FROM mam_han.user_roles r JOIN mam_han.role_permissions p ON p.role_key=r.role_key JOIN mam_han.users u ON u.id=r.user_id WHERE r.user_id=$1 AND u.disabled_at IS NULL",
        [row.scheduled_by],
      );
      if (!permissions.some((item) => item.permission === "Content.Publish")) {
        await this.failSchedule(
          row.id,
          row.revision,
          "Người đặt lịch không còn quyền xuất bản. Cần kiểm tra và duyệt lại.",
        );
        continue;
      }
      const actor = {
        id: row.scheduled_by,
        permissions: permissions.map((item) => item.permission),
      } as Principal;
      try {
        await this.action(actor, row.id, {
          revision: row.revision,
          action: "publish",
          reason: "Xuất bản theo lịch đã được quản trị viên đặt.",
        });
      } catch {
        await this.failSchedule(
          row.id,
          row.revision,
          "Lịch xuất bản chưa thực hiện được. Cần kiểm tra tham chiếu và duyệt lại.",
        );
      }
    }
  }
  private async failSchedule(id: string, revision: number, reason: string) {
    await this.db.transaction(async (client) => {
      const result = await client.query(
        "UPDATE mam_han.admin_content SET status='changes_requested',revision=revision+1,reviewed_by=NULL,scheduled_at=NULL,scheduled_by=NULL,updated_at=now() WHERE id=$1 AND revision=$2 AND status='scheduled' RETURNING id",
        [id, revision],
      );
      if (result.rows.length)
        await audit(
          client,
          null,
          "content.schedule_failed",
          "content",
          id,
          reason,
        );
    });
  }
}
