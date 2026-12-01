import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BillingService } from './billing.service';
import { BillingController, StripeWebhookController } from './billing.controller';
import { EntitlementGuard } from './entitlement.guard';
import { PremiumDemoController } from './premium-demo.controller';
import { Plan, PlanSchema, Subscription, SubscriptionSchema, ProcessedStripeEvent, ProcessedStripeEventSchema } from './billing.schemas';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    MongooseModule.forFeature([
      { name: Plan.name, schema: PlanSchema },
      { name: Subscription.name, schema: SubscriptionSchema },
      { name: ProcessedStripeEvent.name, schema: ProcessedStripeEventSchema }
    ])
  ],
  controllers: [BillingController, StripeWebhookController, PremiumDemoController],
  providers: [BillingService, EntitlementGuard],
  exports: [BillingService, EntitlementGuard]
})
export class BillingModule {}
