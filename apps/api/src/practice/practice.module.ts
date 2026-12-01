import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { ContentModule } from '../content/content.module';
import { PracticeController } from './practice.controller';
import { PracticeService } from './practice.service';
import { RecallState, RecallStateSchema } from './recall.schema';

@Module({
  imports: [
    AuthModule,
    ContentModule,
    MongooseModule.forFeature([{ name: RecallState.name, schema: RecallStateSchema }])
  ],
  controllers: [PracticeController],
  providers: [PracticeService],
  exports: [PracticeService]
})
export class PracticeModule {}
