import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { TrialModule } from "../trial/trial.module";
import { AuthController, ProfileController } from "./identity.controller";
import { IdentityService } from "./identity.service";
import { LearnerProfileService } from "./learner-profile.service";
import { AccountMailService } from "./account-mail.service";
import { AccountSecurityService } from "./account-security.service";
import { MfaService } from "./mfa.service";
import { RuntimeSettingsModule } from '../settings/runtime-settings.module';
import {
  AccountSecurityController,
  RecoveryController,
} from "./security.controller";

@Module({
  imports: [DatabaseModule, TrialModule,RuntimeSettingsModule],
  controllers: [
    AuthController,
    ProfileController,
    AccountSecurityController,
    RecoveryController,
  ],
  providers: [
    IdentityService,
    LearnerProfileService,
    AccountMailService,
    AccountSecurityService,
    MfaService,
  ],
  exports: [IdentityService],
})
export class IdentityModule {}
