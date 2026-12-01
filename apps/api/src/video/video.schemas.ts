import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum RenderStatus {
  QUEUED = 'queued',
  RENDERING = 'rendering',
  DONE = 'done',
  FAILED = 'failed'
}

/** E9-S2 — render job lifecycle. Workers pick queued jobs, output to media volume. */
@Schema({ timestamps: true })
export class RenderJob {
  @Prop({ type: String, required: true, index: true })
  tenantId!: string;

  @Prop({ type: String, required: true })
  lessonSlug!: string;

  @Prop({ type: String, required: true })
  compositionId!: string;

  @Prop({ type: Object, default: {} })
  compositionProps!: Record<string, unknown>;

  @Prop({ type: String, enum: RenderStatus, default: RenderStatus.QUEUED, index: true })
  status!: RenderStatus;

  @Prop({ type: Object })
  output?: { mp4Url?: string; posterUrl?: string; durationSeconds?: number };

  @Prop({ type: String })
  error?: string;

  @Prop({ type: Date })
  startedAt?: Date;

  @Prop({ type: Date })
  finishedAt?: Date;
}

export type RenderJobDocument = HydratedDocument<RenderJob>;
export const RenderJobSchema = SchemaFactory.createForClass(RenderJob);
