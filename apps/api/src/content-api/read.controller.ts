import { Controller, Get, NotFoundException, Param, UseGuards } from '@nestjs/common';
import { AuthGuard, CurrentUser, AuthUser } from '../auth/guards';
import { ContentService } from '../content/content.service';
import { CacheService } from '../common/cache.service';
import { UserRole } from '../users/user.schema';

function ctx(user: AuthUser) {
  return { tenantId: user.tenantId, isAdmin: user.role === UserRole.ADMIN };
}

/**
 * Public read surface (authenticated). Catalog responses are cached
 * cache-aside; writes invalidate the catalog prefix.
 */
@Controller('catalog')
@UseGuards(AuthGuard)
export class CatalogReadController {
  constructor(
    private readonly content: ContentService,
    private readonly cache: CacheService
  ) {}

  @Get('topics')
  async topics(@CurrentUser() user: AuthUser) {
    // cache key includes tenant: private content differs per tenant
    return this.cache.wrap(`catalog:topics:${user.tenantId}`, 60, async () => {
      const docs = await this.content.topics.find(ctx(user));
      return docs.map((d: any) => ({
        slug: d.slug, title: d.title, category: d.category, summary: d.summary,
        scope: d.scope, questionCount: (d.questions ?? []).length, sectionCount: (d.sections ?? []).length
      }));
    });
  }

  @Get('topics/:slug')
  async topic(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    const doc = await this.cache.wrap(`catalog:topic:${user.tenantId}:${slug}`, 60, async () => {
      return this.content.topics.findBySlug(ctx(user), slug);
    });
    if (!doc) throw new NotFoundException('topic not found');
    return doc;
  }

  @Get('scenarios')
  async scenarios(@CurrentUser() user: AuthUser) {
    return this.cache.wrap(`catalog:scenarios:${user.tenantId}`, 60, async () => {
      return this.content.scenarios.find(ctx(user));
    });
  }

  @Get('visual-lessons/:slug')
  async visualLesson(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    const docs = await this.cache.wrap(`catalog:lessons:${user.tenantId}`, 60, async () => {
      return this.content.visualLessons.find(ctx(user));
    });
    const doc = (docs as any[]).find((l) => l.slug === slug);
    if (!doc) throw new NotFoundException('visual lesson not found');
    return doc;
  }

  @Get('cache-stats')
  cacheStats() {
    return this.cache.stats();
  }
}
