import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import { attemptColumns, exerciseColumns, lockAttempt, type AttemptRow } from "./attempt.repository";
import { grade, shuffleOptions, type ExerciseRow, type GradableExercise } from "./grading";

interface SavedExercise extends ExerciseRow {
  value: string | null;
  correct: boolean | null;
  feedback: string | null;
}

@Injectable()
export class AttemptService {
  constructor(private readonly db: DatabaseService) {}

  async start(userId: string, lessonId: string) {
    const { rows: [lesson] } = await this.db.query<{ id: string; version: number; available: boolean }>(`
      SELECT l.id, l.current_version AS version,
        (l.prerequisite_id IS NULL OR COALESCE(p.passed, false)) AS available
      FROM mam_han.lessons l
      LEFT JOIN mam_han.lesson_progress p ON p.lesson_id = l.prerequisite_id AND p.user_id = $1
      WHERE l.id = $2 AND NOT l.guest_trial AND (l.retired_at IS NULL OR EXISTS(SELECT 1 FROM mam_han.attempts a WHERE a.user_id=$1 AND a.lesson_id=l.id AND a.submitted_at IS NULL))
    `, [userId, lessonId]);
    if (!lesson) throw new NotFoundException("Lesson not found.");
    if (!lesson.available) {
      throw new ForbiddenException({ code: "LESSON_LOCKED", message: "Complete the prerequisite lesson first." });
    }
    const { rows: [attempt] } = await this.db.query<{ id: string }>(`
      INSERT INTO mam_han.attempts (user_id, lesson_id, lesson_version) VALUES ($1, $2, $3)
      ON CONFLICT (user_id, lesson_id) WHERE submitted_at IS NULL
      DO UPDATE SET user_id = EXCLUDED.user_id RETURNING id
    `, [userId, lesson.id, lesson.version]);
    return { attemptId: attempt.id };
  }

  async snapshot(userId: string, attemptId: string) {
    const { rows } = await this.db.query<SavedExercise & {
      lessonId: string; lessonVersion: number; title: string; shuffleSeed: string; submittedAt: Date | null;
      kind: string; intro: unknown[];
    }>(`
      SELECT a.lesson_id AS "lessonId", a.lesson_version AS "lessonVersion", a.submitted_at AS "submittedAt",
        a.shuffle_seed AS "shuffleSeed", COALESCE(v.title,l.title) AS title, l.kind, v.intro, ${exerciseColumns}, x.value, x.correct,
        CASE WHEN x.exercise_id IS NOT NULL THEN e.private_rubric->>'feedback' END AS feedback
      FROM mam_han.attempts a
      JOIN mam_han.lessons l ON l.id = a.lesson_id
      JOIN mam_han.lesson_versions v ON(v.lesson_id,v.version)=(a.lesson_id,a.lesson_version)
      JOIN mam_han.exercises e ON (e.lesson_id, e.lesson_version) = (a.lesson_id, a.lesson_version)
      LEFT JOIN mam_han.answers x ON x.attempt_id = a.id AND x.exercise_id = e.id
      WHERE a.id = $1 AND a.user_id = $2 ORDER BY e.position
    `, [attemptId, userId]);
    const [attempt] = rows;
    if (!attempt) throw new NotFoundException("Attempt not found.");

    return {
      id: attemptId, lessonId: attempt.lessonId, lessonVersion: attempt.lessonVersion,
      title: attempt.title, kind: attempt.kind, intro: attempt.intro, submitted: attempt.submittedAt !== null,
      exercises: rows.map((exercise) => ({
        id: exercise.id,
        type: exercise.type,
        schemaVersion: exercise.schemaVersion,
        prompt: exercise.prompt,
        cue: exercise.cue,
        stage: exercise.stage ?? null,
        options: shuffleOptions(exercise.options, exercise.shuffleSeed, exercise.id),
        answer: exercise.value === null ? null : {
          value: exercise.value,
          correct: exercise.correct,
          feedback: exercise.feedback,
        },
      })),
    };
  }

  saveAnswer(userId: string, attemptId: string, exerciseId: string, value: string) {
    return this.db.transaction(async (client) => {
      const attempt = await lockAttempt(client, userId, attemptId);
      const { rows: [exercise] } = await client.query<GradableExercise & {
        value: string | null; correct: boolean; feedback: string;
      }>(`
        SELECT ${exerciseColumns}, e.private_rubric->>'answer' AS expected,
          e.private_rubric->>'feedback' AS feedback, x.value, x.correct
        FROM mam_han.exercises e
        LEFT JOIN mam_han.answers x ON x.attempt_id = $1 AND x.exercise_id = e.id
        WHERE e.id = $2 AND e.lesson_id = $3 AND e.lesson_version = $4
      `, [attemptId, exerciseId, attempt.lessonId, attempt.lessonVersion]);
      if (!exercise) throw new NotFoundException("Exercise not found.");
      if (exercise.value === value) {
        return { value, correct: exercise.correct, feedback: exercise.feedback };
      }
      if (attempt.submittedAt || exercise.value !== null) {
        throw new ConflictException({ code: "ANSWER_LOCKED", message: "The original answer has already been saved." });
      }
      const correct = grade(exercise, value);
      await client.query(`
        INSERT INTO mam_han.answers (attempt_id, exercise_id, lesson_id, lesson_version, value, correct)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, [attemptId, exerciseId, attempt.lessonId, attempt.lessonVersion, value, correct]);
      return { value, correct, feedback: exercise.feedback };
    });
  }

  async result(userId: string, attemptId: string) {
    const { rows: [attempt] } = await this.db.query<AttemptRow>(`
      SELECT ${attemptColumns} FROM mam_han.attempts WHERE id = $1 AND user_id = $2
    `, [attemptId, userId]);
    if (!attempt) throw new NotFoundException("Attempt not found.");
    if (!attempt.submittedAt) throw new ConflictException("Submit the lesson to see the result.");
    return attempt;
  }
}
