import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

/** Token metering per tenant per month — budget enforcement is data-driven. */
@Schema({ timestamps: true })
export class AiUsage {
  @Prop({ type: String, required: true, index: true })
  tenantId!: string;

  /** YYYY-MM bucket */
  @Prop({ type: String, required: true, index: true })
  month!: string;

  @Prop({ type: Number, default: 0 })
  tokensUsed!: number;

  @Prop({ type: Number, default: 0 })
  requestCount!: number;
}

export type AiUsageDocument = HydratedDocument<AiUsage>;
export const AiUsageSchema = SchemaFactory.createForClass(AiUsage);
AiUsageSchema.index({ tenantId: 1, month: 1 }, { unique: true });
