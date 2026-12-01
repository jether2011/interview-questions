import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Topic, TopicSchema, Scenario, ScenarioSchema, VisualLesson, VisualLessonSchema
} from './content.schemas';
import { ContentService } from './content.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Topic.name, schema: TopicSchema },
      { name: Scenario.name, schema: ScenarioSchema },
      { name: VisualLesson.name, schema: VisualLessonSchema }
    ])
  ],
  providers: [ContentService],
  exports: [ContentService, MongooseModule]
})
export class ContentModule {}
