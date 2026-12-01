import { Module, MiddlewareConsumer } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { HealthController } from './health.controller';
import { RequestIdMiddleware } from './request-id.middleware';
import { AuthModule } from './auth/auth.module';
import { ContentModule } from './content/content.module';
import { SeedModule } from './seed/seed.module';
import { ContentApiModule } from './content-api/content-api.module';
import { BillingModule } from './billing/billing.module';
import { EmailModule } from './email/email.module';
import { AiModule } from './ai/ai.module';
import { TotpModule } from './totp/totp.module';
import { VideoModule } from './video/video.module';
import { PracticeModule } from './practice/practice.module';
import { CsrfGuard } from './auth/guards';
import { loadConfig } from './config';

@Module({
  imports: [
    MongooseModule.forRootAsync({ useFactory: () => ({ uri: loadConfig().mongoUrl }) }),
    AuthModule,
    ContentModule,
    SeedModule,
    ContentApiModule,
    BillingModule,
    EmailModule,
    AiModule,
    TotpModule,
    VideoModule,
    PracticeModule
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: CsrfGuard }
  ]
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
