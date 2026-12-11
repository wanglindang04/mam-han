import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { LearningModule } from "../learning/learning.module";
import { TrialClaimService } from "./trial-claim.service";
import { TrialController } from "./trial.controller";
import { TrialService } from "./trial.service";
import { RuntimeSettingsModule } from '../settings/runtime-settings.module';

@Module({
  imports: [DatabaseModule, LearningModule,RuntimeSettingsModule],
  controllers: [TrialController],
  providers: [TrialService, TrialClaimService],
  exports: [TrialClaimService],
})
export class TrialModule {}
