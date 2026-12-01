import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

/** Plans are data — names/prices editable without deploys. */
@Schema({ timestamps: true })
export class Plan {
  @Prop({ type: String, required: true, unique: true })
  key!: string; // lite | pro | premium

  @Prop({ type: String, required: true })
  name!: string;

  @Prop({ type: Number, required: true })
  priceCents!: number;

  @Prop({ type: String, default: 'usd' })
  currency!: string;

  @Prop({ type: String })
  stripePriceId?: string;

  @Prop({ type: Object, required: true })
  limits!: {
    maxPrivateTopics: number;
    maxPrivateQuestions: number;
    aiAccess: boolean;
    videoRendersPerMonth: number;
  };

  @Prop({ type: [String], default: [] })
  features!: string[];

  @Prop({ type: Number, default: 0 })
  sortOrder!: number;
}

export type PlanDocument = HydratedDocument<Plan>;
export const PlanSchema = SchemaFactory.createForClass(Plan);

export enum SubscriptionStatus {
  ACTIVE = 'active',
  TRIALING = 'trialing',
  PAST_DUE = 'past_due',
  CANCELED = 'canceled',
  INCOMPLETE = 'incomplete'
}

/**
 * Subscription state is written ONLY by the signed webhook handler —
 * never by client callbacks. That is the entire anti-tamper design.
 */
@Schema({ timestamps: true })
export class Subscription {
  @Prop({ type: String, required: true, unique: true, index: true })
  tenantId!: string;

  @Prop({ type: String, index: true })
  stripeCustomerId?: string;

  @Prop({ type: String, index: true })
  stripeSubscriptionId?: string;

  @Prop({ type: String, default: 'free' })
  planKey!: string;

  @Prop({ type: String, enum: SubscriptionStatus, default: SubscriptionStatus.ACTIVE })
  status!: SubscriptionStatus;

  /** cancellation takes effect here, not instantly — grace-period policy */
  @Prop({ type: Date })
  currentPeriodEnd?: Date;

  @Prop({ type: Boolean, default: false })
  cancelAtPeriodEnd!: boolean;
}

export type SubscriptionDocument = HydratedDocument<Subscription>;
export const SubscriptionSchema = SchemaFactory.createForClass(Subscription);

/** Idempotent webhook processing — replayed events are no-ops. */
@Schema({ timestamps: true })
export class ProcessedStripeEvent {
  @Prop({ type: String, required: true, unique: true, index: true })
  eventId!: string;

  @Prop({ type: String, required: true })
  type!: string;
}

export type ProcessedStripeEventDocument = HydratedDocument<ProcessedStripeEvent>;
export const ProcessedStripeEventSchema = SchemaFactory.createForClass(ProcessedStripeEvent);
