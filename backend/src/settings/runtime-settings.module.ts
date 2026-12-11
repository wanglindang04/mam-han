import { ForbiddenException, Injectable, Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { DatabaseService } from "../database/database.service";

@Injectable()
export class RuntimeSettingsService {
  constructor(private readonly db: DatabaseService) {}
  async assertEnabled(key: "registrationEnabled" | "trialEnabled") {
    const {
      rows: [setting],
    } = await this.db.query<{ value: boolean }>(
      "SELECT value FROM mam_han.runtime_settings WHERE key=$1",
      [key],
    );
    if (setting?.value === false)
      throw new ForbiddenException({
        code: "FEATURE_DISABLED",
        message: "This feature is temporarily unavailable.",
      });
  }
}
@Module({
  imports: [DatabaseModule],
  providers: [RuntimeSettingsService],
  exports: [RuntimeSettingsService],
})
export class RuntimeSettingsModule {}
