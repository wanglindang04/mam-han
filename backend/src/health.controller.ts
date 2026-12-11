import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import { DatabaseService } from "./database/database.service";
import { PublicRoute } from "./identity/access.guard";

@ApiTags("Health")
@PublicRoute()
@SkipThrottle()
@Controller("health")
export class HealthController {
  constructor(private readonly db: DatabaseService) {}

  @Get("live")
  live() {
    return { status: "ok" };
  }

  @Get("ready")
  async ready() {
    try {
      const {
        rows: [health],
      } = await this.db.query<{ ready: boolean }>(`
        SELECT to_regclass('mam_han.sessions') IS NOT NULL
           AND to_regclass('mam_han.attempts') IS NOT NULL
           AND to_regclass('mam_han.learning_profiles') IS NOT NULL
           AND to_regclass('mam_han.guest_attempts') IS NOT NULL
           AND to_regclass('mam_han.account_challenges') IS NOT NULL
           AND to_regclass('mam_han.user_mfa') IS NOT NULL
           AND to_regclass('mam_han.placement_attempts') IS NOT NULL
           AND to_regclass('mam_han.admin_content') IS NOT NULL AS ready
      `);
      if (health.ready) return { status: "ok" };
    } catch {
      throw new ServiceUnavailableException();
    }
    throw new ServiceUnavailableException();
  }
}
