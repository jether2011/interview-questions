import 'reflect-metadata';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Test } from '@nestjs/testing';
import { MongooseModule } from '@nestjs/mongoose';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { ContentModule } from '../src/content/content.module';
import { ContentService } from '../src/content/content.service';
import { ContentScope } from '../src/content/content.schemas';
import { TenantContext } from '../src/content/tenant-repository';
import { SeedModule } from '../src/seed/seed.module';
import { SeedService } from '../src/seed/seed.service';

describe('E3 multitenancy + seed acceptance', () => {
  let mongod: MongoMemoryServer;
  let content: ContentService;
  let seed: SeedService;
  let moduleRef: any;

  const tenantA: TenantContext = { tenantId: 'user-a', isAdmin: false };
  const tenantB: TenantContext = { tenantId: 'user-b', isAdmin: false };

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongod.getUri('tenant-test')),
        ContentModule,
        SeedModule
      ]
    }).compile();
    content = moduleRef.get(ContentService);
    seed = moduleRef.get(SeedService);
  });

  afterAll(async () => {
    await moduleRef?.close();
    await mongod?.stop();
  });

  it('E3-S2: private content invisible across tenants — by id, enumeration, filter injection', async () => {
    const docA = await content.topics.createPrivate(tenantA, {
      slug: 'a-secret-notes',
      title: 'A private notes',
      questions: [], sections: []
    } as any);

    // owner reads it
    const ownRead = await content.topics.findBySlug(tenantA, 'a-secret-notes');
    expect(ownRead).not.toBeNull();

    // tenant B cannot read by slug
    const crossRead = await content.topics.findBySlug(tenantB, 'a-secret-notes');
    expect(crossRead).toBeNull();

    // tenant B cannot see it in enumeration
    const allForB = await content.topics.find(tenantB);
    expect(allForB.map((d: any) => d.slug)).not.toContain('a-secret-notes');

    // filter injection: hostile extra filter cannot widen visibility
    const injected = await content.topics.findOne(tenantB, { _id: (docA as any)._id } as any);
    expect(injected).toBeNull();
    const injectedOr = await content.topics.find(tenantB, { tenantId: 'user-a' } as any);
    expect(injectedOr.length).toBe(0);

    // tenant B cannot update or delete A's content
    const updated = await content.topics.updateOwned(tenantB, { slug: 'a-secret-notes' } as any, { title: 'pwned' } as any);
    expect(updated).toBeNull();
    const deleted = await content.topics.deleteOwned(tenantB, { slug: 'a-secret-notes' } as any);
    expect(deleted).toBe(false);

    // scope-escalation through patch is stripped
    const escalated = await content.topics.updateOwned(tenantA, { slug: 'a-secret-notes' } as any, {
      title: 'renamed', scope: ContentScope.GLOBAL, tenantId: 'admin'
    } as any);
    expect(escalated?.scope).toBe(ContentScope.PRIVATE);
    expect(escalated?.tenantId).toBe('user-a');
    expect(escalated?.title).toBe('renamed');

    // global content visible to both tenants
    await content.topics.upsertGlobal('java-fundamentals', {
      title: 'Java', questions: [], sections: []
    } as any);
    const globalForB = await content.topics.findBySlug(tenantB, 'java-fundamentals');
    expect(globalForB).not.toBeNull();
  });

  it('E3-S3: seed migrates the real catalog with exact counts and is idempotent', async () => {
    const webRoot = resolve(__dirname, '../../..');
    const first = await seed.run(webRoot);
    expect(first.topics).toBe(19);
    expect(first.questions).toBe(281);
    expect(first.sections).toBe(185);
    // scenario count tracks the canonical catalog (data/system-design-scenes.json),
    // which grows as outline scenarios graduate — derive rather than hardcode
    const canonical = JSON.parse(readFileSync(resolve(webRoot, 'data/system-design-scenes.json'), 'utf8'));
    expect(first.scenarios).toBe(canonical.scenarios.length);
    expect(first.visualLessons).toBe(1);

    // re-running is idempotent — same counts, no duplicates
    const second = await seed.run(webRoot);
    expect(second.topics).toBe(19);
    const allGlobal = await content.topics.find(tenantA, { scope: ContentScope.GLOBAL } as any);
    const slugs = allGlobal.map((d: any) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    // food-delivery visual lesson intact with 8 steps
    const lessons = await content.visualLessons.find(tenantA, { scope: ContentScope.GLOBAL } as any);
    const food = lessons.find((l: any) => (l as any).slug === 'food-delivery-system-design');
    expect(food).toBeDefined();
    expect((food as any).steps.length).toBe(8);
    expect((food as any).media?.src).toContain("food-delivery");
  });
});
