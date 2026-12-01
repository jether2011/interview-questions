import { Inject, Injectable, Optional } from '@nestjs/common';

export interface PlanLimits {
  maxPrivateTopics: number;
  maxPrivateQuestions: number;
  aiAccess: boolean;
  videoRendersPerMonth: number;
}

/**
 * Static plan definitions — the entitlement SOURCE becomes Stripe webhook
 * state in E6, but the shape is final. Plans are data, not code.
 */
export const PLANS: Record<string, PlanLimits> = {
  free: { maxPrivateTopics: 3, maxPrivateQuestions: 30, aiAccess: false, videoRendersPerMonth: 0 },
  lite: { maxPrivateTopics: 10, maxPrivateQuestions: 200, aiAccess: false, videoRendersPerMonth: 2 },
  pro: { maxPrivateTopics: 100, maxPrivateQuestions: 2000, aiAccess: false, videoRendersPerMonth: 10 },
  premium: { maxPrivateTopics: -1, maxPrivateQuestions: -1, aiAccess: true, videoRendersPerMonth: 60 }
};

/**
 * Entitlement resolution — reads effective plan from billing state (E6).
 * Falls back to free when billing is unreachable: fail closed on paid
 * features, never fail open.
 */
@Injectable()
export class EntitlementService {
  constructor(
    @Optional() @Inject('BillingService') private readonly billing?: {
      effectivePlanKey: (tenantId: string) => Promise<string>;
    }
  ) {}

  async limitsFor(tenantId: string): Promise<{ plan: string; limits: PlanLimits }> {
    let plan = 'free';
    try {
      if (this.billing) plan = await this.billing.effectivePlanKey(tenantId);
    } catch {
      plan = 'free';
    }
    return { plan, limits: PLANS[plan] ?? PLANS['free']! };
  }
}
