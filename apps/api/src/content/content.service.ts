import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Topic, TopicDocument, Scenario, ScenarioDocument, VisualLesson, VisualLessonDocument } from './content.schemas';
import { TenantRepository } from './tenant-repository';

/**
 * Data-access facade — the ONLY way controllers reach content.
 * Internally wraps every model in a TenantRepository.
 */
@Injectable()
export class ContentService {
  readonly topics: TenantRepository<TopicDocument>;
  readonly scenarios: TenantRepository<ScenarioDocument>;
  readonly visualLessons: TenantRepository<VisualLessonDocument>;

  constructor(
    @InjectModel(Topic.name) topicModel: Model<TopicDocument>,
    @InjectModel(Scenario.name) scenarioModel: Model<ScenarioDocument>,
    @InjectModel(VisualLesson.name) visualLessonModel: Model<VisualLessonDocument>
  ) {
    this.topics = new TenantRepository(topicModel);
    this.scenarios = new TenantRepository(scenarioModel);
    this.visualLessons = new TenantRepository(visualLessonModel);
  }
}
