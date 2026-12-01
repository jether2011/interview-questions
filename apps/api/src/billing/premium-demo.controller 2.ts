import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard, CurrentUser, AuthUser } from '../auth/guards';
import { EntitlementGuard, RequiresPlan } from './entitlement.guard';

/** E6-S1 proof surface — premium-only route. */
@Controller('ai')
@UseGuards(AuthGuard, EntitlementGuard)
export class PremiumDemoController {
  @Get('status')
  @RequiresPlan('premium')
  status(@CurrentUser() user: AuthUser) {
    return { aiAccess: true, tenant: user.tenantId };
  }
}
