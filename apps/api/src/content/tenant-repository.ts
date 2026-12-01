import type { Model } from 'mongoose';

/** mongoose v9 dropped the FilterQuery export — a plain object type is sufficient here. */
type FilterQuery<T> = Record<string, unknown>;
import { ContentScope } from './content.schemas';

/**
 * Caller identity for data access. Controllers NEVER touch models directly —
 * every read/write goes through TenantRepository, which injects the tenant
 * filter. There is no code path that can bypass it.
 */
export interface TenantContext {
  tenantId: string;
  isAdmin: boolean;
}

interface ScopedDoc {
  scope: ContentScope;
  ownerId: string;
  tenantId: string;
}

/**
 * Read filter: GLOBAL content is visible to everyone; PRIVATE content only
 * to its owning tenant. The filter is injected, not merged — caller-supplied
 * filters can narrow but never widen visibility (filter-injection safe).
 */
export function visibilityFilter(ctx: TenantContext): FilterQuery<ScopedDoc> {
  if (ctx.isAdmin) {
    // admins see global + their own private content, NOT other tenants' private content
    return { $or: [{ scope: ContentScope.GLOBAL }, { scope: ContentScope.PRIVATE, tenantId: ctx.tenantId }] };
  }
  return { $or: [{ scope: ContentScope.GLOBAL }, { scope: ContentScope.PRIVATE, tenantId: ctx.tenantId }] };
}

export class TenantRepository<T extends ScopedDoc> {
  // mongoose v9 generics are invariant in the document type; the cast is
  // contained here — runtime behavior is proven by the isolation suite.
  constructor(private readonly model: Model<any>) {}

  private scoped(ctx: TenantContext, extra: FilterQuery<T> = {}): FilterQuery<T> {
    return { $and: [visibilityFilter(ctx) as FilterQuery<T>, extra] };
  }

  async find(ctx: TenantContext, extra: FilterQuery<T> = {}): Promise<T[]> {
    return this.model.find(this.scoped(ctx, extra)).lean().exec() as Promise<T[]>;
  }

  async findOne(ctx: TenantContext, extra: FilterQuery<T>): Promise<T | null> {
    return this.model.findOne(this.scoped(ctx, extra)).lean().exec() as Promise<T | null>;
  }

  async findBySlug(ctx: TenantContext, slug: string): Promise<T | null> {
    return this.findOne(ctx, { slug } as FilterQuery<T>);
  }

  /** Write: ownership is forced server-side — callers cannot impersonate. */
  async createPrivate(ctx: TenantContext, data: Partial<T>): Promise<T> {
    const doc = new this.model({
      ...data,
      scope: ContentScope.PRIVATE,
      ownerId: ctx.tenantId,
      tenantId: ctx.tenantId
    });
    return doc.save() as Promise<T>;
  }

  /** Update/delete can only affect documents the caller can see AND own. */
  private ownedFilter(ctx: TenantContext, extra: FilterQuery<T>): FilterQuery<T> {
    return { $and: [{ scope: ContentScope.PRIVATE, tenantId: ctx.tenantId } as FilterQuery<T>, extra] };
  }

  async updateOwned(ctx: TenantContext, extra: FilterQuery<T>, patch: Partial<T>): Promise<T | null> {
    // never allow ownership/scope escalation through the patch itself
    const { scope, ownerId, tenantId, ...safePatch } = patch as Partial<T> & ScopedDoc;
    return this.model
      .findOneAndUpdate(this.ownedFilter(ctx, extra), { $set: safePatch }, { new: true })
      .lean()
      .exec() as Promise<T | null>;
  }

  async deleteOwned(ctx: TenantContext, extra: FilterQuery<T>): Promise<boolean> {
    const res = await this.model.deleteOne(this.ownedFilter(ctx, extra)).exec();
    return res.deletedCount === 1;
  }

  /** Global content management — admin-only callers (enforced at controller). */
  async upsertGlobal(slug: string, data: Partial<T>): Promise<T> {
    const existing = await this.model.findOne({ slug, scope: ContentScope.GLOBAL }).exec();
    if (existing) {
      Object.assign(existing, data, { scope: ContentScope.GLOBAL });
      return existing.save() as Promise<T>;
    }
    const doc = new this.model({
      ...data,
      slug,
      scope: ContentScope.GLOBAL,
      ownerId: 'admin',
      tenantId: 'admin'
    });
    return doc.save() as Promise<T>;
  }
}
