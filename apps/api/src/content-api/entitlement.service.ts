import { Injectable } from '@nestjs/common';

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
 * Entitlement resolution. Until E6 wires subscription state, every user is
 * on the free plan — the hook is final, only the source changes.
 */
@Injectable()
export class EntitlementService {
  async limitsFor(_tenantId: string): Promise<{ plan: string; limits: PlanLimits }> {
    // E6: look up subscription plan by tenantId. Until then everyone is free.
    return { plan: 'free', limits: PLANS['free']! };
  }
}
