import {
  Injectable,
  Logger,
  Module,
  type OnApplicationShutdown,
  type OnModuleInit,
} from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { AdminController, WorldLayoutController } from "./admin.controller";
import { AdminContentService } from "./admin-content.service";
import { AdminUsersService } from "./admin-users.service";
import { AdminDashboardService } from "./admin-dashboard.service";
import { AdminOpsService } from "./admin-ops.service";
import { AdminMediaService } from "./admin-media.service";
import { AdminMapService } from "./admin-map.service";
import { JourneyConfigService } from "./journey-config.service";
import { CronController } from "./cron.controller";

@Injectable()
class ContentScheduler implements OnModuleInit, OnApplicationShutdown {
  private timer?: ReturnType<typeof setInterval>;
  private running = false;
  private readonly logger = new Logger("ContentScheduler");
  constructor(private readonly content: AdminContentService) {}
  onModuleInit() {
    // Serverless (Vercel) không giữ tiến trình chạy nền: lịch đăng bài do Vercel Cron gọi CronController.
    if (process.env.NODE_ENV === "test" || process.env.VERCEL === "1") return;
    this.timer = setInterval(() => {
      if (this.running) return;
      this.running = true;
      this.content
        .publishDue()
        .catch(() => this.logger.warn("Scheduled publication needs attention."))
        .finally(() => {
          this.running = false;
        });
    }, 60_000);
    this.timer.unref();
  }
  onApplicationShutdown() {
    if (this.timer) clearInterval(this.timer);
  }
}
@Module({
  imports: [DatabaseModule],
  controllers: [AdminController, WorldLayoutController, CronController],
  providers: [
    AdminContentService,
    AdminUsersService,
    AdminDashboardService,
    AdminOpsService,
    AdminMediaService,
    AdminMapService,
    JourneyConfigService,
    ContentScheduler,
  ],
})
export class AdminModule {}
