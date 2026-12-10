import type { PoolClient } from "pg";
import { sessionHash } from "../identity/session";

export interface GuestAttempt {
  id: string;
  lessonId: string;
  lessonVersion: number;
  claimedAt: Date | null;
}

export async function lockGuestAttempt(client: PoolClient, token: string) {
  const { rows: [attempt] } = await client.query<GuestAttempt>(`
    SELECT id, lesson_id AS "lessonId", lesson_version AS "lessonVersion", claimed_at AS "claimedAt"
    FROM mam_han.guest_attempts WHERE token_hash = $1 AND expires_at > now() FOR UPDATE
  `, [sessionHash(token)]);
  return attempt;
}
