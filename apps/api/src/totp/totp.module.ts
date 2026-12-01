import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TotpService } from './totp.service';
import { TotpController } from './totp.controller';
import { TotpEnrollment, TotpEnrollmentSchema, EmailOtp, EmailOtpSchema } from './totp.schema';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    MongooseModule.forFeature([
      { name: TotpEnrollment.name, schema: TotpEnrollmentSchema },
      { name: EmailOtp.name, schema: EmailOtpSchema }
    ])
  ],
  controllers: [TotpController],
  providers: [TotpService],
  exports: [TotpService]
})
export class TotpModule {}
