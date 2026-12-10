import { ConflictException, Injectable } from "@nestjs/common";
import type { PoolClient } from "pg";
import { DatabaseService } from "../database/database.service";
import { attemptColumns, lockAttempt, type AttemptRow } from "./attempt.repository";
import { scoreAttempt } from "./grading";

@Injectable()
export class SubmissionService {
  constructor(private readonly db: DatabaseService) {}

  submit(userId: string, attemptId: string) {
    return this.db.transaction(async (client) => {
      const attempt = await lockAttempt(client, userId, attemptId);
      return this.finalize(client, userId, attempt);
    });
  }

  async finalize(client: PoolClient, userId: string, attempt: AttemptRow) {
    if (attempt.submittedAt) return attempt;
    const attemptId = attempt.id;
    const { rows: [totals] } = await client.query<{ required: number; answered: number; correct: number; passPercent: number }>(`
      SELECT count(*)::int AS required, count(x.exercise_id)::int AS answered,
        count(*) FILTER (WHERE x.correct)::int AS correct, v.pass_percent AS "passPercent"
      FROM mam_han.lesson_versions v
      JOIN mam_han.exercises e ON (e.lesson_id, e.lesson_version) = (v.lesson_id, v.version)
      LEFT JOIN mam_han.answers x ON x.attempt_id = $1 AND x.exercise_id = e.id
      WHERE v.lesson_id = $2 AND v.version = $3 GROUP BY v.pass_percent
    `, [attemptId, attempt.lessonId, attempt.lessonVersion]);
    if (!totals || totals.answered < totals.required) {
      throw new ConflictException({ code: "LESSON_INCOMPLETE", message: "Answer every question before submitting." });
    }

    const { score, passed, firstPassXp } = scoreAttempt(totals.correct, totals.required, totals.passPercent);
    const { rows: [result] } = await client.query<AttemptRow>(`
      WITH progress AS (
        INSERT INTO mam_han.lesson_progress AS p (user_id, lesson_id, best_score, passed)
        VALUES ($1, $2, $4, $5)
        ON CONFLICT (user_id, lesson_id) DO UPDATE SET
          best_score = GREATEST(p.best_score, EXCLUDED.best_score),
          passed = p.passed OR EXCLUDED.passed
      ), reward AS (
        INSERT INTO mam_han.xp_ledger (user_id, lesson_id, attempt_id, amount)
        SELECT $1, $2, $3, $6 WHERE $5
        ON CONFLICT (user_id, lesson_id) DO NOTHING RETURNING amount
      ), cards AS (
        INSERT INTO mam_han.review_cards (user_id, target_id, skill)
        SELECT DISTINCT $1::uuid, review_target_id, skill
        FROM mam_han.exercises WHERE lesson_id = $2 AND lesson_version = $7 AND $5
        ON CONFLICT (user_id, target_id, skill) DO NOTHING
      )
      UPDATE mam_han.attempts SET submitted_at = now(), score = $4, passed = $5,
        xp_awarded = COALESCE((SELECT amount FROM reward), 0)
      WHERE id = $3 AND user_id = $1 RETURNING ${attemptColumns}
    `, [userId, attempt.lessonId, attemptId, score, passed, firstPassXp, attempt.lessonVersion]);
    return result;
  }
}
