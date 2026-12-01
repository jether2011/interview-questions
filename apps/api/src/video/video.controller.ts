import { Body, Controller, Get, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { AuthGuard, RolesGuard, Roles, CurrentUser, AuthUser } from '../auth/guards';
import { UserRole } from '../users/user.schema';
import { VideoService } from './video.service';

@Controller('video')
@UseGuards(AuthGuard)
export class VideoController {
  constructor(@Inject(VideoService) private readonly video: VideoService) {}

  @Post('renders')
  enqueue(
    @CurrentUser() user: AuthUser,
    @Body() body: { lessonSlug?: string; compositionId?: string; props?: Record<string, unknown> }
  ) {
    return this.video.enqueueRender(
      user.tenantId,
      body?.lessonSlug ?? 'food-delivery-system-design',
      body?.compositionId ?? 'FoodDeliveryVisualLesson',
      body?.props ?? {}
    );
  }

  @Get('renders')
  list(@CurrentUser() user: AuthUser) {
    return this.video.list(user.tenantId);
  }

  @Get('renders/:id')
  status(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.video.status(user.tenantId, id);
  }
}

/** E9-S3 — admin regenerates recap videos for any lesson */
@Controller('admin/video')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminVideoController {
  constructor(@Inject(VideoService) private readonly video: VideoService) {}

  @Post('regenerate')
  regenerate(@Body() body: { lessonSlug?: string; compositionId?: string }) {
    return this.video.enqueueRender(
      'admin',
      body?.lessonSlug ?? 'food-delivery-system-design',
      body?.compositionId ?? 'FoodDeliveryVisualLesson',
      { regenerate: true }
    );
  }
}
