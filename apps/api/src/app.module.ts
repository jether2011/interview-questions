import { Module, MiddlewareConsumer } from '@nestjs/common';
import { HealthController } from './health.controller';
import { RequestIdMiddleware } from './request-id.middleware';

@Module({
  controllers: [HealthController]
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
