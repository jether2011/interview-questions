import {
  BadRequestException, Body, Controller, ForbiddenException, Get, Headers,
  HttpCode, Inject, Post, Req, UnauthorizedException, UseGuards
} from '@nestjs/common';
import type { Request } from 'express';
import { BillingService } from './billing.service';
import { AuthGuard, CurrentUser, AuthUser } from '../auth/guards';
import { UsersService } from '../users/users.service';

/**
 * THE webhook endpoint. NGINX routes only POST /api/webhooks/stripe here
 * directly through the backend-proxy. Signature verification over the raw
 * body is the whole security model — no signature, no state change.
 */
@Controller('webhooks')
export class StripeWebhookController {
  constructor(@Inject(BillingService) private readonly billing: BillingService) {}

  @Post('stripe')
  @HttpCode(200)
  async stripe(@Req() req: Request, @Headers('stripe-signature') signature: string | undefined) {
    if (!signature) throw new UnauthorizedException('missing stripe signature');
    const rawBody = (req as any).rawBody as Buffer | undefined;
    if (!rawBody) throw new BadRequestException('raw body required for signature verification');

    const event = this.billing.constructEvent(rawBody, signature);
    const result = await this.billing.processWebhookEvent(event);
    return { received: true, processed: result.processed };
  }
}

@Controller('billing')
@UseGuards(AuthGuard)
export class BillingController {
  constructor(
    @Inject(BillingService) private readonly billing: BillingService,
    @Inject(UsersService) private readonly users: UsersService
  ) {}

  @Get('plans')
  plans() {
    return this.billing.listPlans();
  }

  @Get('subscription')
  async subscription(@CurrentUser() user: AuthUser) {
    const sub = await this.billing.subscriptionFor(user.tenantId);
    const planKey = await this.billing.effectivePlanKey(user.tenantId);
    return {
      plan: planKey,
      status: sub?.status ?? 'active',
      currentPeriodEnd: sub?.currentPeriodEnd ?? null,
      cancelAtPeriodEnd: sub?.cancelAtPeriodEnd ?? false
    };
  }

  @Post('checkout')
  async checkout(@CurrentUser() user: AuthUser, @Body() body: { planKey?: string; baseUrl?: string }) {
    const planKey = body?.planKey;
    if (!planKey || !['lite', 'pro', 'premium'].includes(planKey)) {
      throw new BadRequestException('invalid plan');
    }
    const account = await this.users.findById(user.sub);
    const baseUrl = body?.baseUrl ?? process.env.APP_BASE_URL ?? 'http://localhost:3000';
    const session = await this.billing.createCheckoutSession(user.tenantId, account?.email ?? '', planKey, baseUrl);
    return { checkoutUrl: session.url };
  }

  @Post('portal')
  async portal(@CurrentUser() user: AuthUser, @Body() body: { baseUrl?: string }) {
    const baseUrl = body?.baseUrl ?? process.env.APP_BASE_URL ?? 'http://localhost:3000';
    const session = await this.billing.createPortalSession(user.tenantId, baseUrl);
    return { portalUrl: session.url };
  }
}
