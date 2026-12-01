import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum ProgressKind {
  QUESTION_DONE = 'question-done',
  TOPIC_STATUS = 'topic-status',
  SCENARIO_COMPLETE = 'scenario-complete',
  SCENARIO_CHECKLIST = 'scenario-checklist',
  WHITEBOARD = 'whiteboard'
}

/**
 * Generic per-user study progress: completion flags, topic status, scenario
 * checklist state, and whiteboard scenes. This is user data, never content —
 * userId/tenantId always come from the JWT, never from input. The `key` is
 * the client-side stable identifier (question key, topic id, scenario id)
 * and `value` is a small JSON payload validated per kind at the controller.
 */
@Schema({ timestamps: true })
export class UserProgress {
  @Prop({ type: String, required: true, index: true })
  userId!: string;

  @Prop({ type: String, required: true, index: true })
  tenantId!: string;

  @Prop({ type: String, required: true, enum: ProgressKind, index: true })
  kind!: ProgressKind;

  @Prop({ type: String, required: true })
  key!: string;

  @Prop({ type: Object, required: true })
  value!: Record<string, unknown>;
}

export type UserProgressDocument = HydratedDocument<UserProgress>;
export const UserProgressSchema = SchemaFactory.createForClass(UserProgress);
UserProgressSchema.index({ tenantId: 1, userId: 1, kind: 1, key: 1 }, { unique: true });
UserProgressSchema.index({ tenantId: 1, userId: 1, kind: 1 });
