import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, Req, Res } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { PublicRoute, RequirePermissions } from "../identity/access.guard";
import type { SessionRequest } from "../identity/session";
import { AnswerDto } from "../learning/learning.dto";
import { TrialClaimService } from "./trial-claim.service";
import { getTrialToken, setTrialCookie } from "./trial-cookie";
import { TrialService } from "./trial.service";

@ApiTags("Guest trial")
@Controller("trial")
export class TrialController {
  constructor(private readonly trial: TrialService, private readonly claims: TrialClaimService) {}

  @PublicRoute()
  @Get()
  async status(@Req() request: Request) {
    return { attempt: await this.trial.snapshot(getTrialToken(request)) };
  }

  @PublicRoute()
  @Throttle({ default: { limit: 12, ttl: 60_000 } })
  @Post()
  async start(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const { session, snapshot } = await this.trial.start(getTrialToken(request));
    if (session) setTrialCookie(response, session.token, session.expiresAt);
    return { attempt: snapshot };
  }

  @PublicRoute()
  @Put("answers/:exerciseId")
  answer(@Req() request: Request, @Param("exerciseId", ParseUUIDPipe) exerciseId: string, @Body() input: AnswerDto) {
    return this.trial.saveAnswer(getTrialToken(request), exerciseId, input.value);
  }

  @Post("claim")
  @RequirePermissions("Learning.Use")
  @HttpCode(200)
  async claim(@Req() request: SessionRequest) {
    return { attempt: await this.claims.claim(request.principal.id, getTrialToken(request)) };
  }
}
