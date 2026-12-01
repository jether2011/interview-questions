import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ContentModule } from '../content/content.module';
import { AuthModule } from '../auth/auth.module';
import { CatalogReadController } from './read.controller';
import { AdminContentController, PrivateContentController } from './write-controllers';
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
    PrivateContentController,
    IntegrationController,
    ApiKeyManagementController
  ],
  providers: [CacheService, EntitlementService, ApiKeyGuard],
  exports: [CacheService, EntitlementService]
})
export class ContentApiModule {}
