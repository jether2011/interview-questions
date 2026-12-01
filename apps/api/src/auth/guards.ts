import {
  CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Inject,
  Injectable, SetMetadata, UnauthorizedException
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { UserRole } from '../users/user.schema';
import { safeEqualHex } from './token-crypto';
import { createHash } from 'node:crypto';

export interface AuthUser {
  sub: string;
  role: UserRole;
  tenantId: string;
}

function extractToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  const cookies = (req as any).cookies ?? {};
  return cookies['jt_access'];
}

/** Verifies the access JWT from cookie or bearer; attaches req.user. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(JwtService) private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const token = extractToken(req);
    if (!token) throw new UnauthorizedException('authentication required');
    try {
      req.user = await this.jwt.verifyAsync<AuthUser>(token);
      return true;
    } catch {
      throw new UnauthorizedException('invalid or expired access token');
    }
  }
}

export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): AuthUser => {
  return ctx.switchToHttp().getRequest().user;
});

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass()
    ]);
    if (!required || required.length === 0) return true;
    const user = context.switchToHttp().getRequest().user as AuthUser | undefined;
    if (!user || !required.includes(user.role)) {
      throw new ForbiddenException('insufficient role');
    }
    return true;
  }
}

/**
 * Double-submit CSRF: mutations on cookie-authenticated routes must send
 * X-CSRF-Token matching the non-httpOnly jt_csrf cookie. Browsers block
 * cross-origin header injection, so a matching header proves same-origin JS.
 * Bearer-token clients (other apps) are not cookie-authenticated and are exempt.
 */
@Injectable()
export class CsrfGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
    if (req.headers.authorization?.startsWith('Bearer ')) return true;

    const cookies = req.cookies ?? {};
    if (!cookies['jt_access']) return true; // not cookie-authenticated

    const cookieToken = cookies['jt_csrf'];
    const headerToken = req.headers['x-csrf-token'];
    if (!cookieToken || !headerToken || typeof headerToken !== 'string') {
      throw new ForbiddenException('CSRF token missing');
    }
    const a = createHash('sha256').update(cookieToken).digest('hex');
    const b = createHash('sha256').update(headerToken).digest('hex');
    if (!safeEqualHex(a, b)) throw new ForbiddenException('CSRF token mismatch');
    return true;
  }
}
