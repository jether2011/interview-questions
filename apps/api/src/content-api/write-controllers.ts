import {
  BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Headers,
  HttpCode, Inject, NotFoundException, Param, Patch, Post, Put, Res,
  UnprocessableEntityException, UseGuards
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { Response } from 'express';
import { ZodError } from 'zod';
import { AuthGuard, RolesGuard, Roles, CurrentUser, AuthUser } from '../auth/guards';
import { UserRole } from '../users/user.schema';
import { ContentService } from '../content/content.service';
import { CacheService } from '../common/cache.service';
import { EntitlementService } from './entitlement.service';
import { topicInputSchema, topicPatchSchema, scenarioInputSchema, scenarioPatchSchema, scenarioGeometryIssues } from './content-validation';
import { ContentScope } from '../content/content.schemas';
import { AuditLog, AuditLogDocument } from '../content/audit.schema';
import { IdempotencyKey, IdempotencyKeyDocument } from '../content/idempotency.schema';

function parseOr422<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (err) {
    if (err instanceof ZodError) {
      throw new UnprocessableEntityException({ message: 'validation failed', issues: err.issues });
    }
    throw err;
  }
}

/**
 * PATCH semantics: absent keys mean untouched. zod `.default()` materializes
 * absent keys even inside `.partial()` schemas (v4), which would silently wipe
 * arrays on every partial patch — strip anything the caller did not send.
 */
function parsePatchOr422<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  const parsed = parseOr422(schema, body) as Record<string, unknown>;
  const raw = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  for (const key of Object.keys(parsed)) {
    if (!(key in raw)) delete parsed[key];
  }
  return parsed as T;
}

abstract class BaseWriteController {
  constructor(
    protected readonly content: ContentService,
    protected readonly cache: CacheService,
    protected readonly auditModel: Model<AuditLogDocument>,
    protected readonly idemModel: Model<IdempotencyKeyDocument>
  ) {}

  protected async audit(actorId: string, action: string, resourceType: string, resourceId: string, metadata?: object) {
    await this.auditModel.create({
      actorId, action, resourceType, resourceId,
      ...(metadata ? { metadata: metadata as Record<string, unknown> } : {})
    });
  }

  /**
   * Idempotency: same key + actor returns the original stored response.
   * Otherwise executes, stores, returns fresh.
   */
  protected async idempotent<T>(
    key: string | undefined,
    actorId: string,
    res: Response,
    execute: () => Promise<{ status: number; body: T }>
  ): Promise<T | undefined> {
    if (!key) {
      const result = await execute();
      res.status(result.status);
      return result.body;
    }
    const existing = await this.idemModel.findOne({ key, actorId }).exec();
    if (existing) {
      res.status(existing.statusCode);
      res.setHeader('x-idempotent-replay', 'true');
      return existing.responseBody as T;
    }
    const result = await execute();
    await this.idemModel.create({
      key, actorId, responseBody: result.body as object, statusCode: result.status,
      expiresAt: new Date(Date.now() + 86400 * 1000)
    }).catch(() => undefined); // race: concurrent same-key — first writer wins
    res.status(result.status);
    return result.body;
  }

  protected invalidateCatalog() {
    return this.cache.invalidate('catalog:');
  }
}

/** E4-S2 — admin content studio: CRUD on GLOBAL content. */
@Controller('admin/content/topics')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminContentController extends BaseWriteController {
  constructor(
    content: ContentService,
    cache: CacheService,
    @InjectModel(AuditLog.name) auditModel: Model<AuditLogDocument>,
    @InjectModel(IdempotencyKey.name) idemModel: Model<IdempotencyKeyDocument>
  ) {
    super(content, cache, auditModel, idemModel);
  }

  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body() body: unknown,
    @Headers('idempotency-key') key: string | undefined,
    @Res({ passthrough: true }) res: Response
  ) {
    const input = parseOr422(topicInputSchema, body);
    return this.idempotent(key, user.sub, res, async () => {
      const existing = await this.content.topics.findOne(
        { tenantId: 'admin', isAdmin: true },
        { slug: input.slug, scope: ContentScope.GLOBAL } as any
      );
      if (existing) throw new BadRequestException('slug already exists in global scope');
      const doc = await this.content.topics.upsertGlobal(input.slug, input as any);
      await this.audit(user.sub, 'create', 'topic', input.slug, { scope: 'GLOBAL' });
      await this.invalidateCatalog();
      return { status: 201, body: { slug: input.slug, id: (doc as any)._id } };
    });
  }

  @Patch(':slug')
  async update(
    @CurrentUser() user: AuthUser,
    @Param('slug') slug: string,
    @Body() body: unknown,
    @Headers('idempotency-key') key: string | undefined,
    @Res({ passthrough: true }) res: Response
  ) {
    const input = parsePatchOr422(topicPatchSchema, body);
    return this.idempotent(key, user.sub, res, async () => {
      const doc = await this.content.topics.findOne({ tenantId: 'admin', isAdmin: true }, { slug, scope: ContentScope.GLOBAL } as any);
      if (!doc) throw new NotFoundException('topic not found');
      await this.content.topics.upsertGlobal(slug, { ...input, slug } as any);
      await this.audit(user.sub, 'update', 'topic', slug, { fields: Object.keys(input) });
      await this.invalidateCatalog();
      return { status: 200, body: { slug, updated: true } };
    });
  }

  @Delete(':slug')
  @HttpCode(200)
  async remove(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    const doc = await this.content.topics.findOne({ tenantId: 'admin', isAdmin: true }, { slug, scope: ContentScope.GLOBAL } as any);
    if (!doc) throw new NotFoundException('topic not found');
    // global delete goes through the admin-owned path
    const model = (this.content.topics as any).model as Model<any>;
    await model.deleteOne({ slug, scope: ContentScope.GLOBAL }).exec();
    await this.audit(user.sub, 'delete', 'topic', slug);
    await this.invalidateCatalog();
    return { deleted: true };
  }
}

/**
 * P2 — admin scenario studio write path: CRUD on GLOBAL scenarios.
 * System design scenarios are developer-produced only (product governance) —
 * this session-authenticated admin lane is the curated write surface; the
 * integration lane can only write PRIVATE scenarios.
 */
@Controller('admin/content/scenarios')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminScenarioController extends BaseWriteController {
  constructor(
    content: ContentService,
    cache: CacheService,
    @InjectModel(AuditLog.name) auditModel: Model<AuditLogDocument>,
    @InjectModel(IdempotencyKey.name) idemModel: Model<IdempotencyKeyDocument>
  ) {
    super(content, cache, auditModel, idemModel);
  }

  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body() body: unknown,
    @Headers('idempotency-key') key: string | undefined,
    @Res({ passthrough: true }) res: Response
  ) {
    const input = parseOr422(scenarioInputSchema, body);
    const issues = scenarioGeometryIssues(input);
    if (issues.length) throw new UnprocessableEntityException({ message: 'invalid scenario geometry', issues });
    return this.idempotent(key, user.sub, res, async () => {
      const existing = await this.content.scenarios.findOne(
        { tenantId: 'admin', isAdmin: true },
        { slug: input.slug, scope: ContentScope.GLOBAL } as any
      );
      if (existing) throw new BadRequestException('slug already exists in global scope');
      const doc = await this.content.scenarios.upsertGlobal(input.slug, input as any);
      await this.audit(user.sub, 'create', 'scenario', input.slug, { scope: 'GLOBAL' });
      await this.invalidateCatalog();
      return { status: 201, body: { slug: input.slug, id: (doc as any)._id } };
    });
  }

  @Patch(':slug')
  async update(
    @CurrentUser() user: AuthUser,
    @Param('slug') slug: string,
    @Body() body: unknown,
    @Headers('idempotency-key') key: string | undefined,
    @Res({ passthrough: true }) res: Response
  ) {
    const input = parsePatchOr422(scenarioPatchSchema, body);
    return this.idempotent(key, user.sub, res, async () => {
      const doc = await this.content.scenarios.findOne({ tenantId: 'admin', isAdmin: true }, { slug, scope: ContentScope.GLOBAL } as any);
      if (!doc) throw new NotFoundException('scenario not found');
      // PATCH replaces arrays wholesale; geometry is validated on the effective document
      const merged = { ...(doc as any), ...input };
      const issues = scenarioGeometryIssues(merged);
      if (issues.length) throw new UnprocessableEntityException({ message: 'invalid scenario geometry', issues });
      await this.content.scenarios.upsertGlobal(slug, { ...input, slug } as any);
      await this.audit(user.sub, 'update', 'scenario', slug, { fields: Object.keys(input) });
      await this.invalidateCatalog();
      return { status: 200, body: { slug, updated: true } };
    });
  }

  @Delete(':slug')
  @HttpCode(200)
  async remove(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    const doc = await this.content.scenarios.findOne({ tenantId: 'admin', isAdmin: true }, { slug, scope: ContentScope.GLOBAL } as any);
    if (!doc) throw new NotFoundException('scenario not found');
    const model = (this.content.scenarios as any).model as Model<any>;
    await model.deleteOne({ slug, scope: ContentScope.GLOBAL }).exec();
    await this.audit(user.sub, 'delete', 'scenario', slug);
    await this.invalidateCatalog();
    return { deleted: true };
  }
}

/** E4-S3 — private content CRUD scoped to the requester, plan-limited. */
@Controller('me/content/topics')
@UseGuards(AuthGuard)
export class PrivateContentController extends BaseWriteController {
  constructor(
    content: ContentService,
    cache: CacheService,
    @InjectModel(AuditLog.name) auditModel: Model<AuditLogDocument>,
    @InjectModel(IdempotencyKey.name) idemModel: Model<IdempotencyKeyDocument>,
    @Inject(EntitlementService) private readonly entitlements: EntitlementService
  ) {
    super(content, cache, auditModel, idemModel);
  }

  private ctx(user: AuthUser) {
    return { tenantId: user.tenantId, isAdmin: user.role === UserRole.ADMIN };
  }

  @Get()
  async list(@CurrentUser() user: AuthUser) {
    const docs = await this.content.topics.find(this.ctx(user), { scope: ContentScope.PRIVATE } as any);
    return docs.map((d: any) => ({ slug: d.slug, title: d.title, questionCount: (d.questions ?? []).length }));
  }

  @Post()
  async create(
    @CurrentUser() user: AuthUser,
    @Body() body: unknown,
    @Headers('idempotency-key') key: string | undefined,
    @Res({ passthrough: true }) res: Response
  ) {
    const input = parseOr422(topicInputSchema, body);
    const { plan, limits } = await this.entitlements.limitsFor(user.tenantId);
    const existingCount = (await this.content.topics.find(this.ctx(user), { scope: ContentScope.PRIVATE } as any)).length;
    if (limits.maxPrivateTopics !== -1 && existingCount >= limits.maxPrivateTopics) {
      throw new ForbiddenException({
        message: `plan '${plan}' allows at most ${limits.maxPrivateTopics} private topics`,
        code: 'PLAN_LIMIT_REACHED'
      });
    }
    if (limits.maxPrivateQuestions !== -1 && input.questions.length > limits.maxPrivateQuestions) {
      throw new ForbiddenException({
        message: `plan '${plan}' allows at most ${limits.maxPrivateQuestions} questions per topic`,
        code: 'PLAN_LIMIT_REACHED'
      });
    }
    return this.idempotent(key, user.sub, res, async () => {
      const existing = await this.content.topics.findOne(this.ctx(user), { slug: input.slug, scope: ContentScope.PRIVATE } as any);
      if (existing) throw new BadRequestException('slug already exists in your private content');
      await this.content.topics.createPrivate(this.ctx(user), input as any);
      await this.audit(user.sub, 'create', 'private-topic', input.slug);
      await this.invalidateCatalog();
      return { status: 201, body: { slug: input.slug, scope: 'PRIVATE' } };
    });
  }

  @Patch(':slug')
  async update(
    @CurrentUser() user: AuthUser,
    @Param('slug') slug: string,
    @Body() body: unknown
  ) {
    const input = parsePatchOr422(topicPatchSchema, body);
    const doc = await this.content.topics.updateOwned(this.ctx(user), { slug } as any, input as any);
    if (!doc) throw new NotFoundException('private topic not found');
    await this.audit(user.sub, 'update', 'private-topic', slug);
    await this.invalidateCatalog();
    return { slug, updated: true };
  }

  @Delete(':slug')
  @HttpCode(200)
  async remove(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    const deleted = await this.content.topics.deleteOwned(this.ctx(user), { slug } as any);
    if (!deleted) throw new NotFoundException('private topic not found');
    await this.audit(user.sub, 'delete', 'private-topic', slug);
    await this.invalidateCatalog();
    return { deleted: true };
  }
}
