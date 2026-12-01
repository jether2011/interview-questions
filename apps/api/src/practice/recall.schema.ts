import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum RecallRating {
  AGAIN = 'again',
  HARD = 'hard',
  GOOD = 'good',
  EASY = 'easy'
}

/**
 * Private spaced-repetition state. This is user progress data, not content:
 * tenantId/userId always come from the JWT and are never accepted from input.
 */
@Schema({ timestamps: true })
export class RecallState {
  @Prop({ type: String, required: true, index: true })
  userId!: string;

  @Prop({ type: String, required: true, index: true })
  tenantId!: string;

  @Prop({ type: String, required: true, index: true })
  topicSlug!: string;

  /** sha256 of the normalized question text — stable across question reordering. */
  @Prop({ type: String, required: true })
  questionKey!: string;

  @Prop({ type: String, required: true })
  question!: string;

  /** Last known array position, kept only as a convenience for direct links. */
  @Prop({ type: Number, required: true })
  questionIndex!: number;

  @Prop({ type: String, required: true, enum: RecallRating })
  lastRating!: RecallRating;

  @Prop({ type: Number, required: true })
  intervalMs!: number;

  @Prop({ type: Date, required: true, index: true })
  dueAt!: Date;

  @Prop({ type: Number, default: 0 })
  reps!: number;

  @Prop({ type: Number, default: 0 })
  lapses!: number;
}

export type RecallStateDocument = HydratedDocument<RecallState>;
export const RecallStateSchema = SchemaFactory.createForClass(RecallState);
RecallStateSchema.index({ tenantId: 1, topicSlug: 1, questionKey: 1 }, { unique: true });
RecallStateSchema.index({ tenantId: 1, dueAt: 1 });
