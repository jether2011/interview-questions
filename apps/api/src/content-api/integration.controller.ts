import {
  Body, Controller, Delete, ForbiddenException, Get, HttpCode, NotFoundException,
  Param, Patch, Post, UnprocessableEntityException, UseGuards
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ZodError } from 'zod';
import { ApiKeyGuard, CurrentApiKey, ApiKeyAuth, assertKeyScope } from './api-key.guard';
import { ApiKeyScope } from './api-key.schema';
import { ContentService } from '../content/content.service';
import { ContentScope } from '../content/content.schemas';
import { topicInputSchema, topicPatchSchema } from './content-validation';
import { AuthGuard, CurrentUser, AuthUser } from '../auth/guards';
import { ApiKey, ApiKeyDocument } from './api-key.schema';
import { generateOpaqueToken, hashToken } from '../auth/token-crypto';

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
 * E4-S4 — external integration surface. Keys act ONLY on the owner's private
 * content: global write is structurally impossible because every write goes
 * through createPrivate/updateOwned with the key's tenant.
 */
@Controller('integration/content')
@UseGuards(ApiKeyGuard)
export class IntegrationController {
  constructor(private readonly content: ContentService) {}

  private ctx(auth: ApiKeyAuth) {
    return { tenantId: auth.tenantId, isAdmin: false };
  }

  @Get('topics')
  async list(@CurrentApiKey() auth: ApiKeyAuth) {
    assertKeyScope(auth, ApiKeyScope.READ);
    const docs = await this.content.topics.find(this.ctx(auth), { scope: ContentScope.PRIVATE } as any);
    return docs.map((d: any) => ({ slug: d.slug, title: d.title, questionCount: (d.questions ?? []).length }));
  }

  @Get('topics/:slug')
  async read(@CurrentApiKey() auth: ApiKeyAuth, @Param('slug') slug: string) {
    assertKeyScope(auth, ApiKeyScope.READ);
    const doc = await this.content.topics.findOne(this.ctx(auth), { slug, scope: ContentScope.PRIVATE } as any);
    if (!doc) throw new NotFoundException('topic not found');
    return doc;
  }

  @Post('topics')
  async create(@CurrentApiKey() auth: ApiKeyAuth, @Body() body: unknown) {
    assertKeyScope(auth, ApiKeyScope.WRITE);
    const input = parseOr422(topicInputSchema, body);
    // even if the payload tries to smuggle scope fields, createPrivate forces them
    await this.content.topics.createPrivate(this.ctx(auth), input as any);
    return { slug: input.slug, scope: 'PRIVATE' };
  }

  @Patch('topics/:slug')
  async update(@CurrentApiKey() auth: ApiKeyAuth, @Param('slug') slug: string, @Body() body: unknown) {
    assertKeyScope(auth, ApiKeyScope.WRITE);
    const input = parseOr422(topicPatchSchema, body);
    const doc = await this.content.topics.updateOwned(this.ctx(auth), { slug } as any, input as any);
    if (!doc) throw new NotFoundException('topic not found');
    return { slug, updated: true };
  }

  @Delete('topics/:slug')
  @HttpCode(200)
  async remove(@CurrentApiKey() auth: ApiKeyAuth, @Param('slug') slug: string) {
    assertKeyScope(auth, ApiKeyScope.WRITE);
    const deleted = await this.content.topics.deleteOwned(this.ctx(auth), { slug } as any);
    if (!deleted) throw new NotFoundException('topic not found');
    return { deleted: true };
  }
}

/** Key management — users create/revoke their own keys (session-authenticated). */
@Controller('me/api-keys')
@UseGuards(AuthGuard)
export class ApiKeyManagementController {
  constructor(@InjectModel(ApiKey.name) private readonly keyModel: Model<ApiKeyDocument>) {}

  @Post()
  async createKey(@CurrentUser() user: AuthUser, @Body() body: { label?: string; scopes?: string[] }) {
    const label = typeof body?.label === 'string' && body.label.length > 0 && body.label.length <= 100
      ? body.label : 'default';
    const requested = Array.isArray(body?.scopes) ? body.scopes : ['read'];
    const scopes = requested.filter((s): s is ApiKeyScope => s === 'read' || s === 'write');
    if (scopes.length === 0) throw new UnprocessableEntityException('invalid scopes');

    const raw = `jk_${generateOpaqueToken()}`;
    await this.keyModel.create({
      keyHash: hashToken(raw),
      ownerId: user.sub,
      tenantId: user.tenantId,
      label,
      scopes,
      prefix: raw.slice(0, 12)
    });
    // the raw key is shown exactly once — only the hash is stored
    return { key: raw, prefix: raw.slice(0, 12), scopes };
  }

  @Get()
  async listKeys(@CurrentUser() user: AuthUser) {
    const docs = await this.keyModel.find({ ownerId: user.sub }).lean().exec();
    return docs.map((d: any) => ({
      id: d._id, label: d.label, prefix: d.prefix, scopes: d.scopes,
      revoked: d.revoked, usageCount: d.usageCount, lastUsedAt: d.lastUsedAt
    }));
  }

  @Delete(':id')
  @HttpCode(200)
  async revoke(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    const res = await this.keyModel.updateOne({ _id: id, ownerId: user.sub }, { revoked: true }).exec();
    if (res.matchedCount === 0) throw new NotFoundException('key not found');
    return { revoked: true };
  }
}
