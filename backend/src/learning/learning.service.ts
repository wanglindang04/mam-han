import { Injectable } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import type { ReviewQuery } from "./learning.dto";

interface LessonSummary {
  id: string;
  title: string;
  summary: string;
  bestScore: number | null;
  journeyId: string | null;
  kind: "vocab" | "quiz" | "test";
  state: "completed" | "locked" | "inProgress" | "available";
}

interface JourneySummary {
  id: string;
  title: string;
  summary: string;
  completed: number;
  total: number;
}

interface ReviewCard {
  id: string;
  glyph: string;
  glyphScript: "zh-Hans" | "zh-Hant";
  alternateGlyph: string | null;
  pinyin: string;
  meaning: string;
  skill: "recognition" | "pinyin" | "hanziInput";
  dueAt: Date;
}

@Injectable()
export class LearningService {
  constructor(private readonly db: DatabaseService) {}

  async home(userId: string) {
    const { rows: [home] } = await this.db.query<{
      lessons: LessonSummary[]; journeys: JourneySummary[]; xp: number; dueCount: number;
    }>(`
      WITH english AS (
        SELECT support_locale = 'en' AS wanted FROM mam_han.preferences WHERE user_id = $1
      ), visible AS (
        SELECT l.id, l.title, l.summary, l.position, l.journey_id, l.kind, mine.best_score,
          CASE WHEN mine.passed THEN 'completed'
            WHEN l.prerequisite_id IS NOT NULL AND NOT COALESCE(prereq.passed, false) THEN 'locked'
            WHEN a.id IS NOT NULL THEN 'inProgress' ELSE 'available' END AS state
        FROM mam_han.lessons l
        LEFT JOIN mam_han.lesson_progress mine ON mine.lesson_id = l.id AND mine.user_id = $1
        LEFT JOIN mam_han.lesson_progress prereq ON prereq.lesson_id = l.prerequisite_id AND prereq.user_id = $1
        LEFT JOIN mam_han.attempts a ON a.lesson_id = l.id AND a.user_id = $1 AND a.submitted_at IS NULL
        WHERE NOT l.guest_trial AND (l.retired_at IS NULL OR a.id IS NOT NULL)
      )
      SELECT
        (SELECT COALESCE(sum(amount), 0)::int FROM mam_han.xp_ledger WHERE user_id = $1) AS xp,
        (SELECT count(*)::int FROM mam_han.review_cards WHERE user_id = $1 AND due_at <= now()) AS "dueCount",
        (SELECT COALESCE(jsonb_agg(jsonb_build_object(
          'id', v.id, 'title', v.title, 'summary', v.summary, 'bestScore', v.best_score,
          'journeyId', v.journey_id, 'kind', v.kind, 'state', v.state
        ) ORDER BY v.position), '[]') FROM visible v) AS lessons,
        (SELECT COALESCE(jsonb_agg(jsonb_build_object(
          'id', j.id,
          'title', CASE WHEN COALESCE((SELECT wanted FROM english), false) THEN j.title_en ELSE j.title END,
          'summary', CASE WHEN COALESCE((SELECT wanted FROM english), false) THEN j.summary_en ELSE j.summary END,
          'completed', counts.completed, 'total', counts.total
        ) ORDER BY j.position), '[]')
        FROM mam_han.journeys j
        JOIN LATERAL (
          SELECT count(*)::int AS total, count(*) FILTER (WHERE v.state = 'completed')::int AS completed
          FROM visible v WHERE v.journey_id = j.id
        ) counts ON counts.total > 0) AS journeys
    `, [userId]);
    return home;
  }

  async review(userId: string, { page, pageSize }: ReviewQuery) {
    const { rows } = await this.db.query<ReviewCard>(`
      SELECT c.id, t.pinyin, c.skill, c.due_at AS "dueAt",
        CASE WHEN p.script_preference = 'traditional'
          THEN COALESCE(t.traditional_glyph, t.glyph) ELSE t.glyph END AS glyph,
        CASE WHEN p.script_preference = 'traditional' AND t.traditional_glyph IS NOT NULL
          THEN 'zh-Hant' ELSE 'zh-Hans' END AS "glyphScript",
        CASE WHEN p.script_preference = 'both'
          THEN NULLIF(t.traditional_glyph, t.glyph) END AS "alternateGlyph",
        CASE WHEN p.support_locale = 'en' THEN t.meaning_en ELSE t.meaning_vi END AS meaning
      FROM mam_han.review_cards c
      JOIN mam_han.review_targets t ON t.id = c.target_id
      JOIN mam_han.preferences p ON p.user_id = c.user_id
      WHERE c.user_id = $1 AND c.due_at <= now()
      ORDER BY c.due_at, c.id LIMIT $2 OFFSET $3
    `, [userId, pageSize + 1, (page - 1) * pageSize]);
    return { items: rows.slice(0, pageSize), page, pageSize, hasMore: rows.length > pageSize };
  }

  /** Course lexicon for the client-side pinyin-to-hanzi input method. */
  async inputLexicon() {
    const { rows } = await this.db.query<{ hanzi: string; pinyin: string }>(`
      SELECT glyph AS hanzi, pinyin
      FROM mam_han.review_targets
      WHERE glyph <> '' AND pinyin <> ''
      GROUP BY glyph, pinyin
      ORDER BY char_length(glyph), glyph, pinyin
      LIMIT 5000
    `);
    return { items: rows };
  }
}
