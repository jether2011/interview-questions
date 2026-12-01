import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiProvider } from './ai-provider';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { AiUsage, AiUsageSchema } from './ai.schemas';
import { BillingModule } from '../billing/billing.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    BillingModule,
    AuthModule,
    MongooseModule.forFeature([{ name: AiUsage.name, schema: AiUsageSchema }])
  ],
  controllers: [AiController],
  providers: [AiProvider, AiService],
  exports: [AiProvider, AiService]
})
export class AiModule {}
