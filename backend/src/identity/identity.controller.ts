import {
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  Post,
  Put,
  Req,
  Res,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { getTrialToken } from "../trial/trial-cookie";
import { AccountSetupRoute, PublicRoute } from "./access.guard";
import {
  LearningProfileDto,
  LoginDto,
  PreferencesDto,
  AvatarDto,
  RegisterDto,
} from "./identity.dto";
import { IdentityService } from "./identity.service";
import { LearnerProfileService } from "./learner-profile.service";
import {
  clearSessionCookie,
  getSessionToken,
  setSessionCookie,
  type SessionRequest,
} from "./session";

@ApiTags("Identity")
@Controller("auth")
export class AuthController {
  constructor(private readonly identity: IdentityService) {}

  @PublicRoute()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post("register")
  async register(
    @Body() input: RegisterDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { token, expiresAt } = await this.identity.register(
      input,
      getTrialToken(request),
    );
    setSessionCookie(response, token, expiresAt);
    return { expiresAt };
  }

  @PublicRoute()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post("login")
  @HttpCode(200)
  async login(
    @Body() input: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { token, expiresAt } = await this.identity.login(
      input,
      getTrialToken(request),
    );
    setSessionCookie(response, token, expiresAt);
    return { expiresAt };
  }

  @PublicRoute()
  @Post("logout")
  @HttpCode(204)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.identity.logout(getSessionToken(request));
    clearSessionCookie(response);
  }
}

@ApiTags("Identity")
@ApiCookieAuth()
@Controller("me")
@AccountSetupRoute()
export class ProfileController {
  constructor(private readonly profile: LearnerProfileService) {}

  @Get()
  async get(@Req() request: SessionRequest) {
    const settings = await this.profile.settings(request.principal.id);
    return { ...request.principal, ...settings };
  }

  @Put("avatar")
  updateAvatar(@Req() request: SessionRequest, @Body() input: AvatarDto) {
    return this.profile.updateAvatar(request.principal.id, input);
  }

  @Get("preferences")
  preferences(@Req() request: SessionRequest) {
    return this.profile.getPreferences(request.principal.id);
  }

  @Patch("preferences")
  updatePreferences(
    @Req() request: SessionRequest,
    @Body() input: PreferencesDto,
  ) {
    return this.profile.updatePreferences(request.principal.id, input);
  }

  @Put("learning-profile")
  saveLearningProfile(
    @Req() request: SessionRequest,
    @Body() input: LearningProfileDto,
  ) {
    return this.profile.saveLearningProfile(request.principal.id, input);
  }
}
