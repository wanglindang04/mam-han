import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { IdentityService } from "./identity.service";
import { getSessionToken, type SessionRequest } from "./session";
import { identityPolicy } from "../config";

const publicKey = Symbol("public");
const permissionKey = Symbol("permissions");
const setupKey = Symbol("accountSetup");

export const PublicRoute = () => SetMetadata(publicKey, true);
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(permissionKey, permissions);
export const AccountSetupRoute = () => SetMetadata(setupKey, true);

@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly identity: IdentityService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(publicKey, targets))
      return true;

    const request = context.switchToHttp().getRequest<SessionRequest>();
    const token = getSessionToken(request);
    const principal = token ? await this.identity.principal(token) : undefined;
    if (!principal) throw new UnauthorizedException();
    if (!this.reflector.getAllAndOverride<boolean>(setupKey, targets)) {
      if(principal.mustChangePassword)throw new ForbiddenException({code:'PASSWORD_CHANGE_REQUIRED',message:'Change your temporary password in Account before continuing.'});
      const policy = identityPolicy();
      if (
        policy.requireAdminMfa &&
        (principal.permissions.includes("Admin.Access")||principal.permissions.includes("System.Configure")) &&
        (!principal.mfaEnabled || !principal.mfaAuthenticated)
      )
        throw new ForbiddenException({
          code: "MFA_SETUP_REQUIRED",
          message: "Administrator MFA is required.",
        });
      if (policy.requireVerifiedEmail && !principal.emailVerified)
        throw new ForbiddenException({
          code: "EMAIL_VERIFICATION_REQUIRED",
          message: "Verify your email first.",
        });
      if (policy.requireConsent && !principal.consentGranted)
        throw new ForbiddenException({
          code: "CONSENT_REQUIRED",
          message: "Accept the current learning data notice.",
        });
    }

    const permissions = this.reflector.getAllAndMerge<string[]>(
      permissionKey,
      targets,
    );
    if (
      !permissions.every((permission) =>
        principal.permissions.includes(permission),
      )
    ) {
      throw new ForbiddenException();
    }
    request.principal = principal;
    return true;
  }
}
