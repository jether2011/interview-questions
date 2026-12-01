import { Body, Controller, Get, HttpCode, Inject, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthGuard, CurrentUser, AuthUser } from '../auth/guards';
import { TotpService } from './totp.service';
import { UsersService } from '../users/users.service';

@Controller('auth/totp')
@UseGuards(AuthGuard)
export class TotpController {
  constructor(
    @Inject(TotpService) private readonly totp: TotpService,
    @Inject(UsersService) private readonly users: UsersService
  ) {}

  @Get('status')
  status(@CurrentUser() user: AuthUser) {
    return this.totp.status(user.sub);
  }

  @Post('enroll/start')
  async start(@CurrentUser() user: AuthUser) {
    const account = await this.users.findById(user.sub);
    return this.totp.startEnrollment(user.sub, account?.email ?? '');
  }

  @Post('enroll/confirm')
  @HttpCode(200)
  confirm(@CurrentUser() user: AuthUser, @Body() body: { code?: string }) {
    if (!body?.code) throw new UnauthorizedException('code required');
    return this.totp.confirmEnrollment(user.sub, body.code);
  }

  @Post('challenge')
  @HttpCode(200)
  async challenge(@CurrentUser() user: AuthUser, @Body() body: { code?: string }) {
    if (!body?.code) throw new UnauthorizedException('code required');
    const ok = await this.totp.verifyChallenge(user.sub, body.code);
    if (!ok) throw new UnauthorizedException('invalid code');
    return { verified: true };
  }

  @Post('email-otp/send')
  @HttpCode(202)
  async sendEmailOtp(@CurrentUser() user: AuthUser) {
    const account = await this.users.findById(user.sub);
    await this.totp.sendEmailOtp(user.sub, account?.email ?? '');
    return { sent: true };
  }

  @Post('email-otp/verify')
  @HttpCode(200)
  async verifyEmailOtp(@CurrentUser() user: AuthUser, @Body() body: { code?: string }) {
    if (!body?.code) throw new UnauthorizedException('code required');
    const ok = await this.totp.verifyEmailOtp(user.sub, body.code);
    if (!ok) throw new UnauthorizedException('invalid or expired code');
    return { verified: true };
  }
}
