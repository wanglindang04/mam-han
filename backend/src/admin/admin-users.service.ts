import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { z } from "zod";
import { DatabaseService } from "../database/database.service";
import { hashPassword } from "../identity/credentials";
import type { Principal } from "../identity/session";
import {
  audit,
  pageSchema,
  paginated,
  parse,
  reasonSchema,
} from "./admin-common";

@Injectable()
export class AdminUsersService {
  constructor(private readonly db: DatabaseService) {}
  async list(query: unknown) {
    const input = parse(
      pageSchema.extend({ status: z.enum(["active", "suspended"]).optional() }),
      query,
    );
    const { rows } = await this.db.query(
      `WITH users_page AS (
    SELECT u.id,u.email,u.display_name AS "displayName",u.created_at AS "createdAt",u.disabled_at AS "disabledAt",u.email_verified_at IS NOT NULL AS "emailVerified",u.password_change_required AS "mustChangePassword",count(*) OVER() AS total
    FROM mam_han.users u WHERE (lower(email) LIKE $1 OR lower(display_name) LIKE $1) AND ($2::text IS NULL OR (u.disabled_at IS NOT NULL)=($2='suspended')) ORDER BY u.created_at DESC,u.id LIMIT $3 OFFSET $4
  ) SELECT u.*,COALESCE(array_agg(r.role_key) FILTER(WHERE r.role_key IS NOT NULL),'{}') AS roles FROM users_page u LEFT JOIN mam_han.user_roles r ON r.user_id=u.id GROUP BY u.id,u.email,u."displayName",u."createdAt",u."disabledAt",u."emailVerified",u."mustChangePassword",u.total ORDER BY u."createdAt" DESC,u.id`,
      [
        `${input.q.toLowerCase()}%`,
        input.status ?? null,
        input.pageSize,
        (input.page - 1) * input.pageSize,
      ],
    );
    return paginated(rows, input.page, input.pageSize);
  }
  async roles() {
    return (
      await this.db.query(
        "SELECT r.key,COALESCE(array_agg(p.permission ORDER BY p.permission) FILTER(WHERE p.permission IS NOT NULL),'{}') AS permissions FROM mam_han.roles r LEFT JOIN mam_han.role_permissions p ON p.role_key=r.key GROUP BY r.key ORDER BY r.key",
      )
    ).rows;
  }
  async detail(id: string) {
    const {
      rows: [user],
    } = await this.db.query(
      `SELECT u.id,u.email,u.display_name AS "displayName",u.created_at AS "createdAt",u.disabled_at AS "disabledAt",u.email_verified_at AS "emailVerifiedAt",u.password_change_required AS "mustChangePassword",
   (SELECT COALESCE(array_agg(role_key),'{}') FROM mam_han.user_roles WHERE user_id=u.id) AS roles,
   (SELECT count(*)::int FROM mam_han.attempts WHERE user_id=u.id) AS attempts,
   (SELECT count(*)::int FROM mam_han.lesson_progress WHERE user_id=u.id AND passed) AS completed,
   (SELECT COALESCE(sum(amount),0)::int FROM mam_han.xp_ledger WHERE user_id=u.id) AS xp,
   (SELECT count(*)::int FROM mam_han.sessions WHERE user_id=u.id AND expires_at>now()) AS sessions,
   EXISTS(SELECT 1 FROM mam_han.user_mfa WHERE user_id=u.id AND enabled_at IS NOT NULL) AS "mfaEnabled"
   FROM mam_han.users u WHERE id=$1`,
      [id],
    );
    if (!user) throw new NotFoundException();
    return user;
  }
  async create(actor: Principal, input: unknown) {
    const value = parse(
      z
        .object({
          email: z.email().max(254),
          displayName: z.string().trim().min(2).max(60),
          temporaryPassword: z.string().min(12).max(128),
          reason: reasonSchema,
        })
        .strict(),
      input,
    );
    const passwordHash = await hashPassword(value.temporaryPassword);
    return this.db.transaction(async (client) => {
      const {
        rows: [user],
      } = await client.query(
        "INSERT INTO mam_han.users(email,display_name,password_hash,password_change_required,bootstrap_expires_at) VALUES($1,$2,$3,true,now()+interval '24 hours') ON CONFLICT(email) DO NOTHING RETURNING id",
        [value.email.toLowerCase(), value.displayName, passwordHash],
      );
      if (!user)
        throw new ConflictException({
          code: "ACCOUNT_EXISTS",
          message: "This email already exists.",
        });
      await client.query(
        "INSERT INTO mam_han.user_roles(user_id,role_key) VALUES($1,'Learner')",
        [user.id],
      );
      await client.query(
        "INSERT INTO mam_han.preferences(user_id) VALUES($1)",
        [user.id],
      );
      await audit(client, actor, "user.created", "user", user.id, value.reason);
      return { id: user.id };
    });
  }
  async update(actor: Principal, id: string, input: unknown) {
    const value = parse(
      z
        .object({
          displayName: z.string().trim().min(2).max(60),
          status: z.enum(["active", "suspended"]),
          reason: reasonSchema,
        })
        .strict(),
      input,
    );
    return this.db.transaction(async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(10482,10)");
      const {
        rows: [target],
      } = await client.query<{ disabled_at: Date | null }>(
        "SELECT disabled_at FROM mam_han.users WHERE id=$1 FOR UPDATE",
        [id],
      );
      if (!target) throw new NotFoundException();
      if (value.status === "suspended") {
        if (id === actor.id)
          throw new ConflictException({
            code: "SELF_SUSPEND_DENIED",
            message: "You cannot suspend your own account.",
          });
        const admins = await client.query(
          "SELECT u.id FROM mam_han.users u JOIN mam_han.user_roles r ON r.user_id=u.id WHERE r.role_key='SystemAdmin' AND u.disabled_at IS NULL",
        );
        if (admins.rows.some((row) => row.id === id) && admins.rows.length <= 1)
          throw new ConflictException({
            code: "LAST_ADMIN",
            message: "Keep at least one active system administrator.",
          });
      }
      await client.query(
        "UPDATE mam_han.users SET display_name=$2,disabled_at=CASE WHEN $3='suspended' THEN COALESCE(disabled_at,now()) ELSE NULL END WHERE id=$1",
        [id, value.displayName, value.status],
      );
      if (value.status === "suspended")
        await client.query("DELETE FROM mam_han.sessions WHERE user_id=$1", [
          id,
        ]);
      await audit(client, actor, "user.updated", "user", id, value.reason, {
        status: value.status,
      });
      return { id };
    });
  }
  async assignRoles(actor: Principal, id: string, input: unknown) {
    const value = parse(
      z
        .object({
          roles: z.array(z.string().min(1).max(50)).min(1).max(10),
          reason: reasonSchema,
        })
        .strict(),
      input,
    );
    if (id === actor.id)
      throw new ForbiddenException({
        code: "SELF_ROLE_CHANGE_DENIED",
        message: "Ask another system administrator to change your roles.",
      });
    return this.db.transaction(async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(10482,10)");
      if (
        !(
          await client.query(
            "SELECT id FROM mam_han.users WHERE id=$1 FOR UPDATE",
            [id],
          )
        ).rows.length
      )
        throw new NotFoundException();
      const roles = [...new Set(value.roles)];
      const valid = await client.query(
        "SELECT key FROM mam_han.roles WHERE key=ANY($1::text[])",
        [roles],
      );
      if (valid.rows.length !== roles.length)
        throw new BadRequestException("Unknown role.");
      const current = await client.query<{ role_key: string }>(
        "SELECT role_key FROM mam_han.user_roles WHERE user_id=$1",
        [id],
      );
      if (
        current.rows.some((row) => row.role_key === "SystemAdmin") &&
        !roles.includes("SystemAdmin")
      ) {
        const remaining = await client.query(
          "SELECT 1 FROM mam_han.users u JOIN mam_han.user_roles r ON r.user_id=u.id WHERE r.role_key='SystemAdmin' AND u.disabled_at IS NULL AND u.id<>$1",
          [id],
        );
        if (!remaining.rows.length)
          throw new ConflictException({
            code: "LAST_ADMIN",
            message: "Keep at least one active system administrator.",
          });
      }
      await client.query("DELETE FROM mam_han.user_roles WHERE user_id=$1", [
        id,
      ]);
      await client.query(
        "INSERT INTO mam_han.user_roles(user_id,role_key) SELECT $1,unnest($2::text[])",
        [id, roles],
      );
      await client.query(
        "UPDATE mam_han.users u SET password_change_required=false,bootstrap_expires_at=NULL WHERE u.id=$1 AND EXISTS(SELECT 1 FROM mam_han.user_roles r JOIN mam_han.role_permissions p ON p.role_key=r.role_key WHERE r.user_id=u.id AND p.permission='Admin.Access')",
        [id],
      );
      await client.query("DELETE FROM mam_han.sessions WHERE user_id=$1", [id]);
      await audit(
        client,
        actor,
        "user.roles_changed",
        "user",
        id,
        value.reason,
        { before: current.rows.map((row) => row.role_key), after: roles },
      );
      return { id, roles };
    });
  }
  async revoke(actor: Principal, id: string, input: unknown) {
    const { reason } = parse(
      z.object({ reason: reasonSchema }).strict(),
      input,
    );
    if (id === actor.id)
      throw new BadRequestException(
        "Use your account security screen to revoke your own sessions.",
      );
    await this.db.transaction(async (client) => {
      if (
        !(await client.query("SELECT 1 FROM mam_han.users WHERE id=$1", [id]))
          .rows.length
      )
        throw new NotFoundException();
      await client.query("DELETE FROM mam_han.sessions WHERE user_id=$1", [id]);
      await audit(client, actor, "user.sessions_revoked", "user", id, reason);
    });
    return { completed: true };
  }
}
