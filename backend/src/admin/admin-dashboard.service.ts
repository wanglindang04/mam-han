import { Injectable } from "@nestjs/common";
import { DatabaseService } from "../database/database.service";
import { pageSchema, paginated, parse } from "./admin-common";
import { z } from "zod";

@Injectable()
export class AdminDashboardService {
  constructor(private readonly db: DatabaseService) {}
  async overview() {
    const {
      rows: [stats],
    } = await this.db.query(`SELECT
    (SELECT count(*)::int FROM mam_han.users) AS users,
    (SELECT count(DISTINCT user_id)::int FROM mam_han.sessions WHERE expires_at>now()) AS "activeSessions",
    (SELECT count(*)::int FROM mam_han.attempts WHERE submitted_at IS NOT NULL) AS completions,
    (SELECT COALESCE(round(avg(score)),0)::int FROM mam_han.attempts WHERE submitted_at IS NOT NULL) AS "averageScore",
    (SELECT count(*)::int FROM mam_han.admin_content WHERE status='in_review') AS "pendingReviews",
    (SELECT count(*)::int FROM mam_han.admin_content WHERE status='published') AS "publishedContent",
    (SELECT count(*)::int FROM mam_han.admin_cases WHERE status IN('open','in_progress')) AS "openCases",
    (SELECT count(*)::int FROM mam_han.admin_content WHERE status='scheduled') AS scheduled`);
    const { rows: activity } = await this.db.query(
      `WITH days AS (SELECT generate_series((current_date-13)::timestamp,current_date::timestamp,interval '1 day')::date AS day), registrations AS (SELECT created_at::date AS day,count(*)::int AS count FROM mam_han.users WHERE created_at>=current_date-13 GROUP BY 1), lessons AS (SELECT submitted_at::date AS day,count(*)::int AS count FROM mam_han.attempts WHERE submitted_at>=current_date-13 GROUP BY 1) SELECT d.day::text,COALESCE(r.count,0) AS registrations,COALESCE(l.count,0) AS completions FROM days d LEFT JOIN registrations r ON r.day=d.day LEFT JOIN lessons l ON l.day=d.day ORDER BY d.day`,
    );
    const { rows: content } = await this.db.query(
      "SELECT status,count(*)::int AS count FROM mam_han.admin_content GROUP BY status",
    );
    return { stats, activity, content };
  }
  async audit(query: unknown) {
    const input = parse(
      pageSchema.extend({ action: z.string().max(80).optional() }),
      query,
    );
    const { rows } = await this.db.query(
      `SELECT a.id::text,a.action,a.entity_type AS "entityType",a.entity_id AS "entityId",a.reason,a.metadata,a.created_at AS "createdAt",u.display_name AS actor,count(*)OVER() AS total FROM mam_han.admin_audit a LEFT JOIN mam_han.users u ON u.id=a.actor_id WHERE ($1::text IS NULL OR a.action=$1) AND (a.action ILIKE $2 OR a.reason ILIKE $2 OR a.entity_id ILIKE $2) ORDER BY a.id DESC LIMIT $3 OFFSET $4`,
      [
        input.action ?? null,
        `%${input.q}%`,
        input.pageSize,
        (input.page - 1) * input.pageSize,
      ],
    );
    return paginated(rows, input.page, input.pageSize);
  }
}
