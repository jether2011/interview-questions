import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import Stripe from 'stripe';
import {
  Subscription, SubscriptionDocument, SubscriptionStatus,
  ProcessedStripeEvent, ProcessedStripeEventDocument,
  Plan, PlanDocument
} from './billing.schemas';
import { PLAN_SEED } from './plan-seed';

/**
 * Billing core. Invariant: subscription state mutates ONLY inside
 * processWebhookEvent — after Stripe signature verification. Client
 * callbacks (success URLs) never write state.
 */
@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private readonly stripe: Stripe | null;

  constructor(
    @InjectModel(Subscription.name) private readonly subModel: Model<SubscriptionDocument>,
    @InjectModel(ProcessedStripeEvent.name) private readonly eventModel: Model<ProcessedStripeEventDocument>,
    @InjectModel(Plan.name) private readonly planModel: Model<PlanDocument>
  ) {
    const key = process.env.STRIPE_SECRET_KEY;
    this.stripe = process.env.PAYMENT_PROVIDER === 'stripe' && key
      ? new Stripe(key)
      : null;
  }

  get enabled(): boolean {
    return this.stripe !== null;
  }

  async seedPlans(): Promise<number> {
    let count = 0;
    for (const plan of PLAN_SEED) {
      await this.planModel.updateOne({ key: plan.key }, { $set: plan }, { upsert: true }).exec();
      count += 1;
    }
    return count;
  }

  async listPlans() {
    return this.planModel.find().sort({ sortOrder: 1 }).lean().exec();
  }

  async subscriptionFor(tenantId: string) {
    return this.subModel.findOne({ tenantId }).lean().exec();
  }

  /** Entitlement resolution: free unless an active paid subscription exists. */
  async effectivePlanKey(tenantId: string): Promise<string> {
    const sub = await this.subscriptionFor(tenantId);
    if (!sub) return 'free';
    const active = sub.status === SubscriptionStatus.ACTIVE || sub.status === SubscriptionStatus.TRIALING;
    // past_due keeps access during the grace window until period end
    const grace = sub.status === SubscriptionStatus.PAST_DUE &&
      sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() > Date.now();
    if (active || grace) {
      // canceled + period not yet ended keeps access until period end
      if (sub.cancelAtPeriodEnd && sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() < Date.now()) {
        return 'free';
      }
      return sub.planKey;
    }
    return 'free';
  }

  async createCheckoutSession(tenantId: string, email: string, planKey: string, baseUrl: string) {
    if (!this.stripe) throw new BadRequestException('payments disabled');
    const plan = await this.planModel.findOne({ key: planKey }).exec();
    if (!plan?.stripePriceId) throw new BadRequestException('plan not purchasable');

    let sub = await this.subModel.findOne({ tenantId }).exec();
    let customerId = sub?.stripeCustomerId;
    if (!customerId) {
      const customer = await this.stripe.customers.create({ email, metadata: { tenantId } });
      customerId = customer.id;
      if (!sub) sub = new this.subModel({ tenantId, planKey: 'free' });
      sub.stripeCustomerId = customerId;
      await sub.save();
    }

    return this.stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price: plan.stripePriceId, quantity: 1 }],
      success_url: `${baseUrl}/me/billing?checkout=success`,
      cancel_url: `${baseUrl}/pricing?checkout=canceled`,
      metadata: { tenantId, planKey }
    });
  }

  async createPortalSession(tenantId: string, baseUrl: string) {
    if (!this.stripe) throw new BadRequestException('payments disabled');
    const sub = await this.subModel.findOne({ tenantId }).exec();
    if (!sub?.stripeCustomerId) throw new BadRequestException('no billing account');
    return this.stripe.billingPortal.sessions.create({
      customer: sub.stripeCustomerId,
      return_url: `${baseUrl}/me/billing`
    });
  }

  /**
   * Webhook entry — signature verification happens before ANY processing.
   * rawBody is mandatory; a parsed body cannot verify.
   */
  constructEvent(rawBody: Buffer, signature: string): Stripe.Event {
    if (!this.stripe) throw new BadRequestException('payments disabled');
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) throw new BadRequestException('webhook secret not configured');
    return this.stripe.webhooks.constructEvent(rawBody, signature, secret);
  }

  /** Idempotent lifecycle sync — replayed events are no-ops. */
  async processWebhookEvent(event: Stripe.Event): Promise<{ processed: boolean }> {
    const existing = await this.eventModel.findOne({ eventId: event.id }).exec();
    if (existing) {
      this.logger.log(`replay of ${event.id} ignored`);
      return { processed: false };
    }
    await this.eventModel.create({ eventId: event.id, type: event.type });

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const stripeSub = event.data.object as Stripe.Subscription;
        await this.syncSubscription(stripeSub);
        break;
      }
      case 'customer.subscription.deleted': {
        const stripeSub = event.data.object as Stripe.Subscription;
        const tenantId = stripeSub.metadata?.tenantId;
        if (tenantId) {
          await this.subModel.updateOne(
            { tenantId },
            { status: SubscriptionStatus.CANCELED, planKey: 'free', cancelAtPeriodEnd: false }
          ).exec();
        }
        break;
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id;
        if (customerId) {
          // grace: keep access until currentPeriodEnd — entitlement logic handles it
          await this.subModel.updateOne(
            { stripeCustomerId: customerId },
            { status: SubscriptionStatus.PAST_DUE }
          ).exec();
        }
        break;
      }
      default:
        this.logger.log(`unhandled event type ${event.type}`);
    }
    return { processed: true };
  }

  private async syncSubscription(stripeSub: Stripe.Subscription) {
    const tenantId = stripeSub.metadata?.tenantId;
    if (!tenantId) {
      this.logger.warn(`subscription ${stripeSub.id} without tenantId metadata`);
      return;
    }
    const priceId = stripeSub.items?.data?.[0]?.price?.id;
    const plan = priceId ? await this.planModel.findOne({ stripePriceId: priceId }).exec() : null;
    const status = stripeSub.status as SubscriptionStatus;

    await this.subModel.updateOne(
      { tenantId },
      {
        $set: {
          stripeSubscriptionId: stripeSub.id,
          stripeCustomerId: typeof stripeSub.customer === 'string' ? stripeSub.customer : stripeSub.customer.id,
          status,
          cancelAtPeriodEnd: stripeSub.cancel_at_period_end ?? false,
          currentPeriodEnd: new Date((stripeSub as any).current_period_end * 1000),
          // planKey upgrades immediately on active; downgrade handled by cancel flow
          ...(plan && (status === SubscriptionStatus.ACTIVE || status === SubscriptionStatus.TRIALING)
            ? { planKey: plan.key }
            : {})
        }
      },
      { upsert: true }
    ).exec();
    this.logger.log(`subscription synced for tenant ${tenantId}: ${status} plan=${plan?.key ?? 'unchanged'}`);
  }
}
