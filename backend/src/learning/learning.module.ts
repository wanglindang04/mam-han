import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { AttemptService } from "./attempt.service";
import { LearningController } from "./learning.controller";
import { LearningService } from "./learning.service";
import { SubmissionService } from "./submission.service";

@Module({
  imports: [DatabaseModule],
  controllers: [LearningController],
  providers: [LearningService, AttemptService, SubmissionService],
  exports: [SubmissionService],
})
export class LearningModule {}
