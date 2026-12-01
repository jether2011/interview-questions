import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AdminController } from './admin.controller';
import { AuthService } from './auth.service';
import { AuthGuard, RolesGuard, CsrfGuard } from './guards';
import { RefreshToken, RefreshTokenSchema } from './refresh-token.schema';
import { PasswordResetToken, PasswordResetTokenSchema } from './password-reset.schema';
import { MailerService } from '../mailer/mailer.service';
import { RateLimitService } from '../common/rate-limit.service';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    UsersModule,
    EmailModule,
    MongooseModule.forFeature([
      { name: RefreshToken.name, schema: RefreshTokenSchema },
      { name: PasswordResetToken.name, schema: PasswordResetTokenSchema }
    ]),
    // registerAsync: env must be read lazily, not at module-import time —
    // otherwise secrets resolve before runtime/test configuration exists.
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET!, // fail-fast config guarantees presence
        signOptions: {
          issuer: process.env.JWT_ISSUER ?? 'https://api.jinterviewlab.com',
          audience: process.env.JWT_AUDIENCE ?? 'jinterview-api'
        },
        verifyOptions: {
          issuer: process.env.JWT_ISSUER ?? 'https://api.jinterviewlab.com',
          audience: process.env.JWT_AUDIENCE ?? 'jinterview-api'
        }
      })
    })
  ],
  controllers: [AuthController, AdminController],
  providers: [AuthService, AuthGuard, RolesGuard, CsrfGuard, MailerService, RateLimitService],
  exports: [AuthService, AuthGuard, RolesGuard, CsrfGuard, MailerService, RateLimitService, JwtModule]
})
export class AuthModule {}
