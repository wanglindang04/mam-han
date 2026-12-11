import {
  Body,
  Controller,
  Get,
  HttpCode,
  Module,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Req,
} from "@nestjs/common";
import { ApiCookieAuth, ApiProperty, ApiTags } from "@nestjs/swagger";
import { IsString, Length, MaxLength } from "class-validator";
import { Throttle } from "@nestjs/throttler";
import { DatabaseModule } from "../database/database.module";
import { RequirePermissions } from "../identity/access.guard";
import type { SessionRequest } from "../identity/session";
import { PlacementService } from "./placement.service";

class PlacementAnswerDto {
  @ApiProperty() @IsString() @Length(1, 16) questionId!: string;
  @ApiProperty() @IsString() @Length(1, 200) @MaxLength(200) value!: string;
}
@ApiTags("Placement")
@ApiCookieAuth()
@RequirePermissions("Learning.Use")
@Controller("placement")
class PlacementController {
  constructor(private readonly placement: PlacementService) {}
  @Get() async latest(@Req() request: SessionRequest) {
    return { attempt: await this.placement.latest(request.principal.id) };
  }
  @Post("attempts")
  @HttpCode(200)
  @Throttle({ default: { limit: 6, ttl: 60_000 } })
  start(@Req() request: SessionRequest) {
    return this.placement.start(request.principal.id);
  }
  @Put("attempts/:id/answer")
  answer(
    @Req() request: SessionRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() input: PlacementAnswerDto,
  ) {
    return this.placement.answer(
      request.principal.id,
      id,
      input.questionId,
      input.value,
    );
  }
}
@Module({
  imports: [DatabaseModule],
  controllers: [PlacementController],
  providers: [PlacementService],
})
export class PlacementModule {}
