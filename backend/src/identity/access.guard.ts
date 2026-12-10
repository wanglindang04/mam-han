import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { IdentityService } from "./identity.service";
import { getSessionToken, type SessionRequest } from "./session";

const publicKey = Symbol("public");
const permissionKey = Symbol("permissions");

export const PublicRoute = () => SetMetadata(publicKey, true);
export const RequirePermissions = (...permissions: string[]) => SetMetadata(permissionKey, permissions);

@Injectable()
export class AccessGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly identity: IdentityService) {}

  async canActivate(context: ExecutionContext) {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(publicKey, targets)) return true;

    const request = context.switchToHttp().getRequest<SessionRequest>();
    const token = getSessionToken(request);
    const principal = token ? await this.identity.principal(token) : undefined;
    if (!principal) throw new UnauthorizedException();

    const permissions = this.reflector.getAllAndMerge<string[]>(permissionKey, targets);
    if (!permissions.every((permission) => principal.permissions.includes(permission))) {
      throw new ForbiddenException();
    }
    request.principal = principal;
    return true;
  }
}
