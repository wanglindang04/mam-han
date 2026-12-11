import { Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { ProblemFilter } from "./common/problem.filter";
import { DatabaseModule } from "./database/database.module";
import { HealthController } from "./health.controller";
import { AccessGuard } from "./identity/access.guard";
import { IdentityModule } from "./identity/identity.module";
import { LearningModule } from "./learning/learning.module";
import { PlacementModule } from "./placement/placement.module";
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    DatabaseModule,
    IdentityModule,
    LearningModule,
    PlacementModule,
    AdminModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 180 }]),
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AccessGuard },
    { provide: APP_FILTER, useClass: ProblemFilter },
  ],
})
export class AppModule {}
