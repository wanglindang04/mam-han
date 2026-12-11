import { BadRequestException, ConflictException } from "@nestjs/common";
import { z } from "zod";
import type { PoolClient } from "pg";
import type { Principal } from "../identity/session";

export const reasonSchema = z.string().trim().min(8).max(500);
export const pageSchema = z.object({
  q: z.string().trim().max(120).default(""),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success)
    throw new BadRequestException({
      code: "VALIDATION_FAILED",
      message: "Check the submitted fields.",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [
          issue.path.join("."),
          [issue.message],
        ]),
      ),
    });
  return parsed.data;
}
export function stale() {
  return new ConflictException({
    code: "REVISION_CONFLICT",
    message: "This item changed. Reload before saving.",
  });
}
export async function audit(
  client: PoolClient,
  actor: Principal | { id: string } | null,
  action: string,
  entityType: string,
  entityId: string,
  reason: string,
  metadata: Record<string, unknown> = {},
) {
  await client.query(
    "INSERT INTO mam_han.admin_audit(actor_id,action,entity_type,entity_id,reason,metadata) VALUES($1,$2,$3,$4,$5,$6)",
    [
      actor?.id ?? null,
      action,
      entityType,
      entityId,
      reason,
      JSON.stringify(metadata),
    ],
  );
}
export function paginated<T extends { total?: string | number }>(
  rows: T[],
  page: number,
  pageSize: number,
) {
  return {
    items: rows.map(({ total, ...item }) => item),
    total: Number(rows[0]?.total ?? 0),
    page,
    pageSize,
  };
}
