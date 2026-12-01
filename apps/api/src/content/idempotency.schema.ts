import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

/**
 * Idempotency keys on mutations: a retried request returns the original
 * stored response instead of executing twice (Stripe-style semantics).
 */
@Schema({ timestamps: true })
export class IdempotencyKey {
  @Prop({ type: String, required: true, unique: true, index: true })
  key!: string;

  @Prop({ type: String, required: true })
  actorId!: string;

  @Prop({ type: Object, required: true })
  responseBody!: Record<string, unknown>;

  @Prop({ type: Number, required: true })
  statusCode!: number;

  @Prop({ type: Date, required: true, index: { expireAfterSeconds: 86400 } })
  expiresAt!: Date;
}

export type IdempotencyKeyDocument = HydratedDocument<IdempotencyKey>;
export const IdempotencyKeySchema = SchemaFactory.createForClass(IdempotencyKey);
