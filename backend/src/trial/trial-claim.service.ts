import { Injectable } from "@nestjs/common";
import type { PoolClient } from "pg";
import { DatabaseService } from "../database/database.service";
import { attemptColumns, type AttemptRow } from "../learning/attempt.repository";
import { SubmissionService } from "../learning/submission.service";
import { lockGuestAttempt } from "./trial.repository";

@Injectable()
export class TrialClaimService {
  constructor(private readonly db: DatabaseService, private readonly submissions: SubmissionService) {}

  claim(userId: string, token: string | undefined) {
    if (!token) return null;
    return this.db.transaction((client) => this.importCompleted(client, userId, token));
  }

  async importCompleted(client: PoolClient, userId: string, token: string | undefined) {
    if (!token) return null;
    const guest = await lockGuestAttempt(client, token);
    if (!guest) return null;

    if (guest.claimedAt) {
      const { rows: [existing] } = await client.query<AttemptRow>(`
        SELECT ${attemptColumns} FROM mam_han.attempts WHERE id = $1 AND user_id = $2
      `, [guest.id, userId]);
      return existing ?? null;
    }

    const { rows: [attempt] } = await client.query<AttemptRow>(`
      INSERT INTO mam_han.attempts (id, user_id, lesson_id, lesson_version, shuffle_seed, started_at)
      SELECT a.id, $2, a.lesson_id, a.lesson_version, a.id, a.started_at
      FROM mam_han.guest_attempts a
      JOIN mam_han.exercises e ON (e.lesson_id, e.lesson_version) = (a.lesson_id, a.lesson_version)
      LEFT JOIN mam_han.guest_answers x ON x.attempt_id = a.id AND x.exercise_id = e.id
      WHERE a.id = $1 GROUP BY a.id
      HAVING count(*) = count(x.exercise_id)
      RETURNING ${attemptColumns}
    `, [guest.id, userId]);
    if (!attempt) return null;

    await client.query(`
      INSERT INTO mam_han.answers (attempt_id, exercise_id, lesson_id, lesson_version, value, correct)
      SELECT attempt_id, exercise_id, lesson_id, lesson_version, value, correct
      FROM mam_han.guest_answers WHERE attempt_id = $1
    `, [guest.id]);
    const result = await this.submissions.finalize(client, userId, attempt);
    await client.query("UPDATE mam_han.guest_attempts SET claimed_at = now() WHERE id = $1", [guest.id]);
    return result;
  }
}
