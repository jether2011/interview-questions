import {
  CanActivate, createParamDecorator, ExecutionContext, ForbiddenException,
  Inject, Injectable, SetMetadata
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BillingService } from './billing.service';

export const REQUIRED_PLAN_KEY = 'requiredPlan';
export const RequiresPlan = (plan: 'lite' | 'pro' | 'premium') => SetMetadata(REQUIRED_PLAN_KEY, plan);

const PLAN_RANK: Record<string, number> = { free: 0, lite: 1, pro: 2, premium: 3 };

/**
 * Entitlement enforcement. Rejection carries an upgrade-prompt payload —
 * the frontend renders it as a conversion surface, not a dead end.
 */
@Injectable()
export class EntitlementGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(BillingService) private readonly billing: BillingService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string>(REQUIRED_PLAN_KEY, [
      context.getHandler(), context.getClass()
    ]);
    if (!required) return true;

    const req = context.switchToHttp().getRequest();
    const user = req.user;
    if (!user) throw new ForbiddenException('authentication required');

    const planKey = await this.billing.effectivePlanKey(user.tenantId);
    if ((PLAN_RANK[planKey] ?? 0) >= (PLAN_RANK[required] ?? 99)) return true;

    throw new ForbiddenException({
      message: `this feature requires the ${required} plan`,
      code: 'UPGRADE_REQUIRED',
      currentPlan: planKey,
      requiredPlan: required,
      upgradeUrl: '/pricing'
    });
  }
}
