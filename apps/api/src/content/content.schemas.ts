import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum ContentScope {
  GLOBAL = 'GLOBAL',
  PRIVATE = 'PRIVATE'
}

/**
 * Multitenancy base — every content document carries scope + ownership.
 * GLOBAL: curated by ADMIN, readable by all. PRIVATE: owned by one tenant,
 * invisible to everyone else. tenantId is always present (admin tenant for global).
 */
@Schema({ timestamps: true })
export class Topic {
  @Prop({ type: String, required: true, enum: ContentScope, index: true })
  scope!: ContentScope;

  @Prop({ type: String, required: true, index: true })
  ownerId!: string;

  @Prop({ type: String, required: true, index: true })
  tenantId!: string;

  @Prop({ type: String, required: true })
  slug!: string;

  @Prop({ type: String, required: true })
  title!: string;

  @Prop({ type: String })
  category?: string;

  @Prop({ type: String })
  summary?: string;

  @Prop({ type: String })
  sourcePath?: string;

  @Prop({ type: String })
  diagram?: string;

  @Prop({ type: [Object], default: [] })
  questions!: Array<{
    question: string;
    answer: string;
    category?: string;
    focus?: string;
    references?: Array<{ label: string; url: string }>;
  }>;

  @Prop({ type: [Object], default: [] })
  sections!: Array<{ title: string; body: string }>;

  @Prop({ type: [Object], default: [] })
  references!: Array<{ label: string; url: string }>;

  @Prop({ type: [Object], default: [] })
  visuals!: unknown[];

  @Prop({ type: [Object], default: [] })
  diagramNodes!: unknown[];

  @Prop({ type: Object })
  enrichment?: {
    marketNotes?: string;
    references: Array<{ label: string; url: string; accessedAt?: string }>;
    enrichedAt: string;
    source: 'manual' | 'agent';
    modelVersion?: string;
  };
}

export type TopicDocument = HydratedDocument<Topic>;
export const TopicSchema = SchemaFactory.createForClass(Topic);
TopicSchema.index({ slug: 1, scope: 1, tenantId: 1 }, { unique: true });
TopicSchema.index({ scope: 1, ownerId: 1 });

@Schema({ timestamps: true })
export class Scenario {
  @Prop({ type: String, required: true, enum: ContentScope, index: true })
  scope!: ContentScope;

  @Prop({ type: String, required: true, index: true })
  ownerId!: string;

  @Prop({ type: String, required: true, index: true })
  tenantId!: string;

  @Prop({ type: String, required: true })
  slug!: string;

  @Prop({ type: String, required: true })
  title!: string;

  @Prop({ type: String })
  summary?: string;

  @Prop({ type: String })
  questionKey?: string;

  @Prop({ type: [Object], default: [] })
  nodes!: unknown[];

  @Prop({ type: [Object], default: [] })
  edges!: unknown[];

  @Prop({ type: [Object], default: [] })
  steps!: unknown[];

  @Prop({ type: [Object], default: [] })
  checklist!: unknown[];

  @Prop({ type: [String], default: [] })
  focus!: string[];

  /** difficulty level from the system design path: 0=foundations 1=core 2=user-facing 3=infra 4=staff */
  @Prop({ type: Number })
  level?: number;

  @Prop({ type: String })
  levelLabel?: string;

  /** key concepts the design must demonstrate, e.g. "Token bucket / leaky bucket" */
  @Prop({ type: [String], default: [] })
  keyConcepts!: string[];

  @Prop({ type: [Object], default: [] })
  references!: Array<{ label: string; url: string }>;

  /**
   * Content maturity: 'outline' = imported skeleton (title/concepts/refs only,
   * no interactive canvas yet); 'interactive' = full nodes/edges/steps/checklist.
   */
  @Prop({ type: String, enum: ['outline', 'interactive'], default: 'interactive' })
  maturity!: string;

  /** per-scenario motion recap video (Remotion render), same shape as VisualLesson.media */
  @Prop({ type: Object })
  media?: { mp4?: string; poster?: string; compositionId?: string };

  /**
   * Deep problem context (markdown): what the system really is, the scale numbers
   * that shape it, why it is genuinely hard, what the interview tests, and where
   * weak answers fail. Rendered in the design lab's retractable context panel.
   */
  @Prop({ type: String })
  problemContext?: string;
}

export type ScenarioDocument = HydratedDocument<Scenario>;
export const ScenarioSchema = SchemaFactory.createForClass(Scenario);
ScenarioSchema.index({ slug: 1, scope: 1, tenantId: 1 }, { unique: true });
ScenarioSchema.index({ scope: 1, ownerId: 1 });

@Schema({ timestamps: true })
export class VisualLesson {
  @Prop({ type: String, required: true, enum: ContentScope, index: true })
  scope!: ContentScope;

  @Prop({ type: String, required: true, index: true })
  ownerId!: string;

  @Prop({ type: String, required: true, index: true })
  tenantId!: string;

  @Prop({ type: String, required: true })
  slug!: string;

  /** slugs of the topics this lesson applies to */
  @Prop({ type: [String], default: [] })
  appliesTo!: string[];

  @Prop({ type: String, required: true })
  thesis!: string;

  @Prop({ type: Object })
  media?: { mp4?: string; poster?: string; compositionId?: string };

  @Prop({ type: [String], default: [] })
  canonicalSections!: string[];

  @Prop({ type: [Object], default: [] })
  steps!: unknown[];

  @Prop({ type: [Object], default: [] })
  tradeoffs!: unknown[];

  @Prop({ type: [String], default: [] })
  failureModes!: string[];
}

export type VisualLessonDocument = HydratedDocument<VisualLesson>;
export const VisualLessonSchema = SchemaFactory.createForClass(VisualLesson);
VisualLessonSchema.index({ scope: 1, ownerId: 1 });
