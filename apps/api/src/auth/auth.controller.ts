import {
  Body, Controller, HttpCode, Inject, Post, Req, Res, UnauthorizedException,
  UnprocessableEntityException, UseGuards, Get
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { loginSchema, registerSchema, resetConfirmSchema, resetRequestSchema } from './auth-schemas';
import { AuthGuard, CurrentUser, AuthUser } from './guards';
import { generateOpaqueToken } from './token-crypto';
import { RateLimitService } from '../common/rate-limit.service';
import { ZodError } from 'zod';

const IS_PROD = process.env.NODE_ENV === 'production';

function cookieOpts(maxAgeMs: number) {
  return {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeMs
  };
}

function setAuthCookies(res: Response, pair: { accessToken: string; refreshToken: string }) {
  res.cookie('jt_access', pair.accessToken, cookieOpts(15 * 60 * 1000));
  res.cookie('jt_refresh', pair.refreshToken, { ...cookieOpts(30 * 24 * 60 * 60 * 1000), path: '/api/auth' });
  // CSRF cookie is readable by same-origin JS (double-submit pattern)
  res.cookie('jt_csrf', generateOpaqueToken(), {
    httpOnly: false, secure: IS_PROD, sameSite: 'lax', path: '/', maxAge: 30 * 24 * 60 * 60 * 1000
  });
}

function clearAuthCookies(res: Response) {
  res.clearCookie('jt_access', { path: '/' });
  res.clearCookie('jt_refresh', { path: '/api/auth' });
  res.clearCookie('jt_csrf', { path: '/' });
}

function parseOr422<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (err) {
    if (err instanceof ZodError) {
      throw new UnprocessableEntityException({ message: 'validation failed', issues: err.issues });
    }
    throw err;
  }
}

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(RateLimitService) private readonly rateLimit: RateLimitService
  ) {}

  @Post('register')
  async register(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const input = parseOr422(registerSchema, body);
    const user = await this.auth.register(input.email, input.password);
    const pair = await this.auth.issuePair(user);
    setAuthCookies(res, pair);
    return { id: user._id, email: user.email, role: user.role };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    // strict login limit: 5 attempts/min per IP (credential-stuffing defense)
    const ip = (req as any).ip ?? 'unknown';
    await this.rateLimit.check('login', ip, 5, 60);
    const input = parseOr422(loginSchema, body);
    const { user, pair } = await this.auth.login(input.email, input.password);
    setAuthCookies(res, pair);
    return { id: user._id, email: user.email, role: user.role };
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.['jt_refresh'];
    if (!token) throw new UnauthorizedException('refresh token missing');
    const pair = await this.auth.rotate(token);
    setAuthCookies(res, pair);
    return { rotated: true };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.['jt_refresh'];
    if (token) await this.auth.logout(token);
    clearAuthCookies(res);
    return { loggedOut: true };
  }

  @Post('password-reset/request')
  @HttpCode(202)
  async requestReset(@Body() body: unknown) {
    const input = parseOr422(resetRequestSchema, body);
    await this.auth.requestPasswordReset(input.email);
    // always 202 — never reveal whether the account exists
    return { accepted: true };
  }

  @Post('password-reset/confirm')
  @HttpCode(200)
  async confirmReset(@Body() body: unknown) {
    const input = parseOr422(resetConfirmSchema, body);
    await this.auth.confirmPasswordReset(input.token, input.password);
    return { reset: true };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@CurrentUser() user: AuthUser) {
    return { id: user.sub, role: user.role, tenantId: user.tenantId };
  }
}
