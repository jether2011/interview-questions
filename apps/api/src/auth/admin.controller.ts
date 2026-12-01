import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard, RolesGuard, Roles, CurrentUser, AuthUser } from './guards';
import { UserRole } from '../users/user.schema';

/** RBAC proof surface — admin-only route. */
@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
export class AdminController {
  @Get('ping')
  @Roles(UserRole.ADMIN)
  ping(@CurrentUser() user: AuthUser) {
    return { admin: true, user: user.sub };
  }
}
