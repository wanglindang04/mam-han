import { ConflictException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import { newSession, sessionHash } from "../identity/session";
import { exerciseColumns } from "../learning/attempt.repository";
import { grade, scoreAttempt, shuffleOptions, type ExerciseRow, type GradableExercise } from "../learning/grading";
import { trialDurationMs } from "./trial-cookie";
import { lockGuestAttempt } from "./trial.repository";
import { RuntimeSettingsService } from '../settings/runtime-settings.module';

interface TrialExercise extends ExerciseRow {
  attemptId: string;
  passPercent: number;
  claimed: boolean;
  value: string | null;
  correct: boolean | null;
  feedback: string | null;
}

@Injectable()
export class TrialService {
  constructor(private readonly db: DatabaseService,private readonly settings:RuntimeSettingsService) {}

  async start(token: string | undefined) {
    await this.settings.assertEnabled('trialEnabled');
    const existing = await this.snapshot(token);
    if (existing) return { snapshot: existing };

    const session = newSession(trialDurationMs);
    const { rowCount } = await this.db.query(`
      WITH expired AS (
        SELECT id FROM mam_han.guest_attempts WHERE expires_at <= now()
        ORDER BY expires_at LIMIT 20 FOR UPDATE SKIP LOCKED
      ), prune AS (
        DELETE FROM mam_han.guest_attempts a USING expired WHERE a.id = expired.id
      )
      INSERT INTO mam_han.guest_attempts (token_hash, lesson_id, lesson_version, expires_at)
      SELECT $1, id, current_version, $2 FROM mam_han.lessons
      WHERE guest_trial ORDER BY position LIMIT 1
    `, [sessionHash(session.token), session.expiresAt]);
    if (!rowCount) throw new ServiceUnavailableException();

    const snapshot = await this.snapshot(session.token);
    if (!snapshot) throw new ServiceUnavailableException();
    return { session, snapshot };
  }

  async snapshot(token: string | undefined) {
    if (!token) return null;
    const { rows } = await this.db.query<TrialExercise>(`
      SELECT a.id AS "attemptId", a.claimed_at IS NOT NULL AS claimed,
        v.pass_percent AS "passPercent", ${exerciseColumns},
        x.value, x.correct, CASE WHEN x.value IS NOT NULL THEN e.private_rubric->>'feedback' END AS feedback
      FROM mam_han.guest_attempts a
      JOIN mam_han.lesson_versions v ON (v.lesson_id, v.version) = (a.lesson_id, a.lesson_version)
      JOIN mam_han.exercises e ON (e.lesson_id, e.lesson_version) = (a.lesson_id, a.lesson_version)
      LEFT JOIN mam_han.guest_answers x ON x.attempt_id = a.id AND x.exercise_id = e.id
      WHERE a.token_hash = $1 AND a.expires_at > now() ORDER BY e.position
    `, [sessionHash(token)]);
    const [first] = rows;
    if (!first) return null;
    const completed = rows.every((row) => row.value !== null);
    const correct = rows.filter((row) => row.correct).length;
    const outcome = scoreAttempt(correct, rows.length, first.passPercent);

    return {
      id: first.attemptId,
      claimed: first.claimed,
      exercises: rows.map((row) => ({
        id: row.id,
        type: row.type,
        schemaVersion: row.schemaVersion,
        prompt: row.prompt,
        cue: row.cue,
        options: shuffleOptions(row.options, row.attemptId, row.id),
        answer: row.value === null ? null : { value: row.value, correct: row.correct, feedback: row.feedback },
      })),
      result: completed ? { correct, total: rows.length, score: outcome.score, passed: outcome.passed } : null,
    };
  }

  saveAnswer(token: string | undefined, exerciseId: string, value: string) {
    if (!token) throw new NotFoundException({ code: "TRIAL_EXPIRED" });
    return this.db.transaction(async (client) => {
      const attempt = await lockGuestAttempt(client, token);
      if (!attempt) throw new NotFoundException({ code: "TRIAL_EXPIRED" });
      const { rows: [exercise] } = await client.query<GradableExercise & {
        value: string | null; correct: boolean; feedback: string;
      }>(`
        SELECT ${exerciseColumns}, e.private_rubric->>'answer' AS expected,
          e.private_rubric->>'feedback' AS feedback, x.value, x.correct
        FROM mam_han.exercises e
        LEFT JOIN mam_han.guest_answers x ON x.attempt_id = $1 AND x.exercise_id = e.id
        WHERE e.id = $2 AND e.lesson_id = $3 AND e.lesson_version = $4
      `, [attempt.id, exerciseId, attempt.lessonId, attempt.lessonVersion]);
      if (!exercise) throw new NotFoundException("Exercise not found.");
      if (exercise.value === value) return { value, correct: exercise.correct, feedback: exercise.feedback };
      if (attempt.claimedAt || exercise.value !== null) {
        throw new ConflictException({ code: "ANSWER_LOCKED", message: "The original answer has already been saved." });
      }
      const correct = grade(exercise, value);
      await client.query(`
        INSERT INTO mam_han.guest_answers (attempt_id, exercise_id, lesson_id, lesson_version, value, correct)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, [attempt.id, exerciseId, attempt.lessonId, attempt.lessonVersion, value, correct]);
      return { value, correct, feedback: exercise.feedback };
    });
  }
}
