import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import { AuthService, type PublicUser } from "../auth/auth.service";
import { readCookie, SESSION_COOKIE, type RequestLike } from "../auth/cookies";

export const ROLES_KEY = "roles";
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

export type AuthedRequest = RequestLike & {
  headers: { cookie?: string; authorization?: string };
  user?: PublicUser;
};

/**
 * Accepts a Supabase access token (phone app, `Authorization: Bearer ...`) or
 * a local session cookie (web apps). It always loads the app user from our DB
 * and never trusts a user id or apartment sent by the client.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const authorization = request.headers.authorization;

    let user: PublicUser;
    if (authorization?.startsWith("Bearer ")) {
      user = await this.auth.currentSupabaseUser(authorization);
    } else {
      user = await this.auth.currentUser(readCookie(request, SESSION_COOKIE));
    }

    if (!user) throw new UnauthorizedException({ code: "unauthorized", message: "Sign in to continue." });
    request.user = user;
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles || roles.length === 0) return true;

    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const role = request.user?.role ?? "";
    if (!roles.includes(role)) {
      throw new ForbiddenException({ code: "forbidden", message: "You do not have access to this action." });
    }
    return true;
  }
}

export function currentUser(request: AuthedRequest): PublicUser {
  if (!request.user) {
    throw new UnauthorizedException({ code: "unauthorized", message: "Sign in to continue." });
  }
  return request.user;
}

export function isManager(user: PublicUser): boolean {
  return user.role === "admin" || user.role === "super_admin";
}
