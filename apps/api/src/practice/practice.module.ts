import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { ContentModule } from '../content/content.module';
import { PracticeController } from './practice.controller';
import { PracticeService } from './practice.service';
import { RecallState, RecallStateSchema } from './recall.schema';
import { ProgressController } from './progress.controller';
import { ProgressService } from './progress.service';
import { UserProgress, UserProgressSchema } from './progress.schema';

@Module({
  imports: [
    AuthModule,
    ContentModule,
    MongooseModule.forFeature([
    { name: RecallState.name, schema: RecallStateSchema },
    { name: UserProgress.name, schema: UserProgressSchema }
  ])
  ],
  controllers: [PracticeController, ProgressController],
  providers: [PracticeService, ProgressService],
  exports: [PracticeService, ProgressService]
})
export class PracticeModule {}
