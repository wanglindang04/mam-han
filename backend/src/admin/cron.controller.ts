// Việc định kỳ cho môi trường serverless: Vercel Cron gọi GET kèm "Authorization: Bearer <CRON_SECRET>".
// Máy chủ chạy lâu (npm start) vẫn dùng ContentScheduler mỗi phút; endpoint này tắt khi chưa cấu hình CRON_SECRET.
import { Controller, Get, Headers, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import { timingSafeEqual } from "node:crypto";
import { readConfig } from "../config";
import { PublicRoute } from "../identity/access.guard";
import { AdminContentService } from "./admin-content.service";

@ApiExcludeController()
@PublicRoute()
@SkipThrottle()
@Controller("internal/cron")
export class CronController {
  constructor(private readonly content: AdminContentService) {}

  // #region Đăng nội dung đã hẹn giờ
  @Get("publish-due")
  async publishDue(@Headers("authorization") authorization?: string) {
    const secret = readConfig().CRON_SECRET;
    if (!secret) throw new NotFoundException();
    const expected = Buffer.from(`Bearer ${secret}`);
    const given = Buffer.from(authorization ?? "");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new UnauthorizedException();
    await this.content.publishDue();
    return { status: "ok" };
  }
  // #endregion
}
