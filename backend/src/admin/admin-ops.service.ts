import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { z } from "zod";
import { DatabaseService } from "../database/database.service";
import { readConfig } from "../config";
import type { Principal } from "../identity/session";
import {
  audit,
  pageSchema,
  paginated,
  parse,
  reasonSchema,
  stale,
} from "./admin-common";

const caseInput = z
  .object({
    kind: z.enum(["support", "content_issue", "moderation"]),
    title: z.string().trim().min(3).max(150),
    description: z.string().trim().min(8).max(4000),
    userId: z.uuid().nullable().default(null),
  })
  .strict();
@Injectable()
export class AdminOpsService {
  constructor(private readonly db: DatabaseService) {}
  async system() {
    const config = readConfig();
    const { rows } = await this.db.query(
      "SELECT key,value,revision,updated_at AS \"updatedAt\" FROM mam_han.runtime_settings WHERE key IN('registrationEnabled','trialEnabled') ORDER BY key",
    );
    return {
      settings: rows,
      environment: config.NODE_ENV,
      emailConfigured: Boolean(config.SMTP_URL && config.MAIL_FROM),
      mfaConfigured: !!config.AUTH_ENCRYPTION_KEY,
      apiVersion: "v1",
      database: "PostgreSQL",
      features: {
        lessonTypes: ["singleChoice", "pinyin", "hanzi", "match"],
        examEngine: false,
        externalVirusScanner: false,
      },
    };
  }
  async setting(actor: Principal, key: string, input: unknown) {
    if (!["registrationEnabled", "trialEnabled"].includes(key))
      throw new NotFoundException();
    const value = parse(
      z
        .object({
          revision: z.number().int().positive(),
          value: z.boolean(),
          reason: reasonSchema,
        })
        .strict(),
      input,
    );
    return this.db.transaction(async (client) => {
      const update = await client.query(
        "UPDATE mam_han.runtime_settings SET value=$2,revision=revision+1,updated_at=now(),updated_by=$3 WHERE key=$1 AND revision=$4 RETURNING revision",
        [key, JSON.stringify(value.value), actor.id, value.revision],
      );
      if (!update.rows.length) throw stale();
      await audit(
        client,
        actor,
        "system.flag_updated",
        "setting",
        key,
        value.reason,
        { value: value.value },
      );
      return update.rows[0];
    });
  }
  async cases(query: unknown) {
    const input = parse(
      pageSchema.extend({
        status: z
          .enum(["open", "in_progress", "resolved", "rejected"])
          .optional(),
      }),
      query,
    );
    const { rows } = await this.db.query(
      `SELECT c.id,c.kind,c.title,c.description,c.status,c.user_id AS "userId",c.assigned_to AS "assignedTo",c.resolution,c.revision,c.updated_at AS "updatedAt",u.display_name AS learner,a.display_name AS assignee,count(*)OVER() AS total FROM mam_han.admin_cases c LEFT JOIN mam_han.users u ON u.id=c.user_id LEFT JOIN mam_han.users a ON a.id=c.assigned_to WHERE ($1::text IS NULL OR c.status=$1) AND (c.title ILIKE $2 OR c.id::text ILIKE $2) ORDER BY c.updated_at DESC,c.id LIMIT $3 OFFSET $4`,
      [
        input.status ?? null,
        `%${input.q}%`,
        input.pageSize,
        (input.page - 1) * input.pageSize,
      ],
    );
    return paginated(rows, input.page, input.pageSize);
  }
  async createCase(actor: Principal, input: unknown) {
    const value = parse(caseInput, input);
    return this.db.transaction(async (client) => {
      if (
        value.userId &&
        !(
          await client.query("SELECT 1 FROM mam_han.users WHERE id=$1", [
            value.userId,
          ])
        ).rows.length
      )
        throw new NotFoundException("User not found.");
      const {
        rows: [record],
      } = await client.query(
        "INSERT INTO mam_han.admin_cases(kind,title,description,user_id,created_by) VALUES($1,$2,$3,$4,$5) RETURNING id",
        [value.kind, value.title, value.description, value.userId, actor.id],
      );
      await audit(
        client,
        actor,
        "case.created",
        "case",
        record.id,
        "Tạo yêu cầu hỗ trợ hoặc xử lý nội dung.",
        { kind: value.kind },
      );
      return record;
    });
  }
  async updateCase(actor: Principal, id: string, input: unknown) {
    const value = parse(
      z
        .object({
          revision: z.number().int().positive(),
          status: z.enum(["open", "in_progress", "resolved", "rejected"]),
          assignedTo: z.uuid().nullable(),
          resolution: z.string().trim().max(4000),
          reason: reasonSchema,
        })
        .strict(),
      input,
    );
    if (
      ["resolved", "rejected"].includes(value.status) &&
      value.resolution.length < 8
    )
      throw new ConflictException("Describe the resolution before closing.");
    return this.db.transaction(async (client) => {
      if (value.assignedTo) {
        const staff = await client.query(
          "SELECT 1 FROM mam_han.user_roles r JOIN mam_han.role_permissions p ON p.role_key=r.role_key WHERE r.user_id=$1 AND p.permission='Case.Manage'",
          [value.assignedTo],
        );
        if (!staff.rows.length)
          throw new ConflictException(
            "Assign to a staff member who can manage cases.",
          );
      }
      const {
        rows: [record],
      } = await client.query(
        "UPDATE mam_han.admin_cases SET status=$2,assigned_to=$3,resolution=$4,revision=revision+1,updated_at=now() WHERE id=$1 AND revision=$5 RETURNING revision",
        [id, value.status, value.assignedTo, value.resolution, value.revision],
      );
      if (!record) throw stale();
      await audit(client, actor, "case.updated", "case", id, value.reason, {
        status: value.status,
      });
      return record;
    });
  }
}
