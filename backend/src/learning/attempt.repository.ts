import { NotFoundException } from "@nestjs/common";
import type { PoolClient } from "pg";

export interface AttemptRow {
  id: string;
  lessonId: string;
  lessonVersion: number;
  submittedAt: Date | null;
  score: number | null;
  passed: boolean | null;
  xpAwarded: number;
}

export const attemptColumns = `
  id, lesson_id AS "lessonId", lesson_version AS "lessonVersion",
  submitted_at AS "submittedAt", score, passed, xp_awarded AS "xpAwarded"
`;

export const exerciseColumns = `
  e.id, e.type, e.schema_version AS "schemaVersion", e.prompt, e.cue,
  e.public_config->'options' AS options, e.public_config->>'stage' AS stage
`;

export async function lockAttempt(client: PoolClient, userId: string, attemptId: string) {
  const { rows: [attempt] } = await client.query<AttemptRow>(`
    SELECT ${attemptColumns} FROM mam_han.attempts
    WHERE id = $1 AND user_id = $2 FOR UPDATE
  `, [attemptId, userId]);
  if (!attempt) throw new NotFoundException("Attempt not found.");
  return attempt;
}
