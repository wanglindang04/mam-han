import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { TrialModule } from "../trial/trial.module";
import { AuthController, ProfileController } from "./identity.controller";
import { IdentityService } from "./identity.service";
import { LearnerProfileService } from "./learner-profile.service";

@Module({
  imports: [DatabaseModule, TrialModule],
  controllers: [AuthController, ProfileController],
  providers: [IdentityService, LearnerProfileService],
  exports: [IdentityService],
})
export class IdentityModule {}
