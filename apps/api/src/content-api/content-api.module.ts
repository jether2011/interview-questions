import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ContentModule } from '../content/content.module';
import { BillingModule } from '../billing/billing.module';
import { BillingService } from '../billing/billing.service';
import { AuthModule } from '../auth/auth.module';
import { CatalogReadController } from './read.controller';
import { AdminContentController, AdminScenarioController, PrivateContentController } from './write-controllers';
import { IntegrationController, ApiKeyManagementController } from './integration.controller';
import { ApiKeyGuard } from './api-key.guard';
import { ApiKey, ApiKeySchema } from './api-key.schema';
import { AuditLog, AuditLogSchema } from '../content/audit.schema';
import { IdempotencyKey, IdempotencyKeySchema } from '../content/idempotency.schema';
import { CacheService } from '../common/cache.service';
import { EntitlementService } from './entitlement.service';

@Module({
  imports: [
    ContentModule,
    BillingModule,
    AuthModule,
    MongooseModule.forFeature([
      { name: ApiKey.name, schema: ApiKeySchema },
      { name: AuditLog.name, schema: AuditLogSchema },
      { name: IdempotencyKey.name, schema: IdempotencyKeySchema }
    ])
  ],
  controllers: [
    CatalogReadController,
    AdminContentController,
    AdminScenarioController,
    PrivateContentController,
    IntegrationController,
    ApiKeyManagementController
  ],
  providers: [
    CacheService, EntitlementService, ApiKeyGuard,
    // alias so EntitlementService resolves the real billing implementation
    { provide: 'BillingService', useExisting: BillingService }
  ],
  exports: [CacheService, EntitlementService]
})
export class ContentApiModule {}
