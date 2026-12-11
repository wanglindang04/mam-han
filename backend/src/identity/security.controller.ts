import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Response } from "express";
import { identityPolicy } from "../config";
import { PublicRoute, AccountSetupRoute } from "./access.guard";
import { AccountSecurityService } from "./account-security.service";
import { MfaService } from "./mfa.service";
import {
  AccountTokenDto,
  ConsentDto,
  DisableMfaDto,
  MfaCodeDto,
  PasswordProofDto,
  RecoveryRequestDto,
  ResetPasswordDto,
} from "./security.dto";
import { ChangePasswordDto } from './security.dto';
import {
  clearSessionCookie,
  getSessionToken,
  sessionHash,
  type SessionRequest,
} from "./session";

@ApiTags("Account security")
@Controller("auth")
@PublicRoute()
@Throttle({ default: { limit: 8, ttl: 60_000 } })
export class RecoveryController {
  constructor(private readonly security: AccountSecurityService) {}
  @Get("capabilities") capabilities() {
    return this.security.capabilities();
  }
  @Post("forgot-password")
  @HttpCode(202)
  forgot(@Body() input: RecoveryRequestDto) {
    return this.security.requestReset(input.email);
  }
  @Post("reset-password")
  @HttpCode(200)
  async reset(
    @Body() input: ResetPasswordDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.security.consume(
      input.token,
      "reset-password",
      input.password,
    );
    clearSessionCookie(response);
    return result;
  }
  @Post("verify-email")
  @HttpCode(200)
  verify(@Body() input: AccountTokenDto) {
    return this.security.consume(input.token, "verify-email");
  }
}

@ApiTags("Account security")
@ApiCookieAuth()
@AccountSetupRoute()
@Controller("me/security")
@Throttle({ default: { limit: 12, ttl: 60_000 } })
export class AccountSecurityController {
  constructor(
    private readonly security: AccountSecurityService,
    private readonly mfa: MfaService,
  ) {}
  @Get() summary(@Req() request: SessionRequest) {
    return this.security.summary(
      request.principal.id,
      getSessionToken(request)!,
    );
  }
  @Post('password') @HttpCode(200)
  changePassword(@Req()request:SessionRequest,@Body()input:ChangePasswordDto){return this.security.changePassword(request.principal.id,getSessionToken(request)!,input.password,input.newPassword);}
  @Post("consent")
  @HttpCode(200)
  consent(@Req() request: SessionRequest, @Body() input: ConsentDto) {
    return this.security.consent(request.principal.id, input.accepted);
  }
  @Post("verification")
  @HttpCode(202)
  verification(@Req() request: SessionRequest) {
    return this.security.requestVerification(request.principal.id);
  }
  @Post("sessions/revoke-others")
  @HttpCode(204)
  revoke(@Req() request: SessionRequest) {
    return this.security.revokeOtherSessions(
      request.principal.id,
      getSessionToken(request)!,
    );
  }
  @Post("mfa/enroll")
  @HttpCode(200)
  enroll(@Req() request: SessionRequest, @Body() input: PasswordProofDto) {
    return this.mfa.enroll(request.principal.id, input.password);
  }
  @Post("mfa/confirm")
  @HttpCode(200)
  confirm(@Req() request: SessionRequest, @Body() input: MfaCodeDto) {
    return this.mfa.verify(request.principal.id, input.code, {
      confirm: true,
      currentTokenHash: sessionHash(getSessionToken(request)!),
    });
  }
  @Post("mfa/disable")
  @HttpCode(204)
  async disable(
    @Req() request: SessionRequest,
    @Body() input: DisableMfaDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    if (
      identityPolicy().requireAdminMfa &&
      (request.principal.permissions.includes("Admin.Access")||request.principal.permissions.includes("System.Configure"))
    )
      throw new ForbiddenException({
        code: "MFA_REQUIRED_FOR_ADMIN",
        message: "Administrators must keep MFA enabled.",
      });
    await this.mfa.disable(request.principal.id, input.password, input.code);
    clearSessionCookie(response);
  }
}
