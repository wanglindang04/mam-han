import { Injectable } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import type { ReviewQuery } from "./learning.dto";

interface LessonSummary {
  id: string;
  title: string;
  summary: string;
  bestScore: number | null;
  state: "completed" | "locked" | "inProgress" | "available";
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
    const { rows: [home] } = await this.db.query<{ lessons: LessonSummary[]; xp: number; dueCount: number }>(`
      SELECT
        (SELECT COALESCE(sum(amount), 0)::int FROM mam_han.xp_ledger WHERE user_id = $1) AS xp,
        (SELECT count(*)::int FROM mam_han.review_cards WHERE user_id = $1 AND due_at <= now()) AS "dueCount",
        COALESCE(jsonb_agg(jsonb_build_object(
          'id', l.id, 'title', l.title, 'summary', l.summary, 'bestScore', mine.best_score,
          'state', CASE WHEN mine.passed THEN 'completed'
            WHEN l.prerequisite_id IS NOT NULL AND NOT COALESCE(prereq.passed, false) THEN 'locked'
            WHEN a.id IS NOT NULL THEN 'inProgress' ELSE 'available' END
        ) ORDER BY l.position), '[]') AS lessons
      FROM mam_han.lessons l
      LEFT JOIN mam_han.lesson_progress mine ON mine.lesson_id = l.id AND mine.user_id = $1
      LEFT JOIN mam_han.lesson_progress prereq ON prereq.lesson_id = l.prerequisite_id AND prereq.user_id = $1
      LEFT JOIN mam_han.attempts a ON a.lesson_id = l.id AND a.user_id = $1 AND a.submitted_at IS NULL
      WHERE NOT l.guest_trial AND (l.retired_at IS NULL OR a.id IS NOT NULL)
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
