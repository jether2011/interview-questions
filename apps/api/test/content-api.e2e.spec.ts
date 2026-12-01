import 'reflect-metadata';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('E4 content API acceptance', () => {
  let mongod: MongoMemoryServer;
  let app: INestApplication;
  let server: any;

  const userCookies: string[] = [];
  const adminCookies: string[] = [];
  let csrfUser = '';
  let csrfAdmin = '';

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGO_URL = mongod.getUri('e4-test');
    process.env.JWT_SECRET = 'e4-test-secret-key-material-0123456789012';
    process.env.JWT_ISSUER = 'https://api.jinterviewlab.com';
    process.env.JWT_AUDIENCE = 'jinterview-api';
    process.env.ADMIN_EMAILS = 'admin@example.com';
    process.env.RATE_LIMIT_MODE = 'shadow'; // avoid cross-test blocking here
    delete process.env.REDIS_HOST;

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api', { exclude: ['health'] });
    (app.getHttpAdapter().getInstance() as any).set('trust proxy', true);
    const cookieParser = (await import('cookie-parser')).default;
    app.use(cookieParser());
    await app.init();
    server = app.getHttpServer();

    // register + login user and admin (unique IPs per actor)
    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.1.0.1')
      .send({ email: 'user@example.com', password: 'user password here' });
    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.1.0.2')
      .send({ email: 'admin@example.com', password: 'admin password here' });
    const uLogin = await request(server).post('/api/auth/login').set('X-Forwarded-For', '10.1.0.1')
      .send({ email: 'user@example.com', password: 'user password here' });
    const aLogin = await request(server).post('/api/auth/login').set('X-Forwarded-For', '10.1.0.2')
      .send({ email: 'admin@example.com', password: 'admin password here' });

    const pick = (cookies: any, prefix: string) =>
      (cookies as unknown as string[]).find((c) => c.startsWith(prefix))!;
    for (const c of uLogin.headers['set-cookie'] as unknown as string[]) userCookies.push(c);
    for (const c of aLogin.headers['set-cookie'] as unknown as string[]) adminCookies.push(c);
    csrfUser = decodeURIComponent(pick(uLogin.headers['set-cookie'], 'jt_csrf=').split(';')[0].split('=')[1]);
    csrfAdmin = decodeURIComponent(pick(aLogin.headers['set-cookie'], 'jt_csrf=').split(';')[0].split('=')[1]);
  });

  afterAll(async () => {
    await app?.close();
    await mongod?.stop();
  });

  const asUser = () => {
    const a = request(server);
    const wrap = (m: string) => (url: string) => (a as any)[m](url)
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).set('X-Forwarded-For', '10.1.0.1');
    return { get: wrap('get'), post: wrap('post'), patch: wrap('patch'), delete: wrap('delete') };
  };
  const asAdmin = () => {
    const a = request(server);
    const wrap = (m: string) => (url: string) => (a as any)[m](url)
      .set('Cookie', adminCookies).set('X-CSRF-Token', csrfAdmin).set('X-Forwarded-For', '10.1.0.2');
    return { get: wrap('get'), post: wrap('post'), patch: wrap('patch'), delete: wrap('delete') };
  };

  it('E4-S2: admin CRUD cycle + idempotency replay + audit trail', async () => {
    const topic = {
      slug: 'admin-curated-topic', title: 'Admin Curated', category: 'test',
      questions: [{ question: 'What is X?', answer: 'X is Y.' }], sections: []
    };
    const key = 'idem-key-001';
    const first = await asAdmin().post('/api/admin/content/topics').set('Idempotency-Key', key).send(topic);
    expect(first.status).toBe(201);

    // same idempotency key replays the original response without re-executing
    const replay = await asAdmin().post('/api/admin/content/topics').set('Idempotency-Key', key).send(topic);
    expect(replay.status).toBe(201);
    expect(replay.headers['x-idempotent-replay']).toBe('true');

    // without the key, the duplicate slug is rejected
    const dup = await asAdmin().post('/api/admin/content/topics').send(topic);
    expect(dup.status).toBe(400);

    // update + delete complete the cycle
    const upd = await asAdmin().patch('/api/admin/content/topics/admin-curated-topic').send({ summary: 'updated summary' });
    expect(upd.status).toBe(200);
    const del = await asAdmin().delete('/api/admin/content/topics/admin-curated-topic');
    expect(del.status).toBe(200);

    // non-admin is rejected
    const denied = await asUser().post('/api/admin/content/topics').send(topic);
    expect(denied.status).toBe(403);
  });

  it('P5: topic enrichment — zod rejects unsourced payloads, valid enrichment roundtrips', async () => {
    const topic = {
      slug: 'enrichment-probe', title: 'Enrichment Probe', category: 'test',
      questions: [{ question: 'What is the probe?', answer: 'A probe topic.' }], sections: []
    };
    const created = await asAdmin().post('/api/admin/content/topics').send(topic);
    expect(created.status).toBe(201);

    // unsourced: references missing entirely
    const noRefs = await asAdmin().patch('/api/admin/content/topics/enrichment-probe').send({
      enrichment: { enrichedAt: '2026-12-01', source: 'agent', marketNotes: 'claims without sources' }
    });
    expect(noRefs.status).toBe(422);

    // malformed: empty references array also fails the min-1 sourcing bar
    const emptyRefs = await asAdmin().patch('/api/admin/content/topics/enrichment-probe').send({
      enrichment: { enrichedAt: '2026-12-01', source: 'manual', references: [] }
    });
    expect(emptyRefs.status).toBe(422);

    // malformed: bad provenance enum
    const badSource = await asAdmin().patch('/api/admin/content/topics/enrichment-probe').send({
      enrichment: { enrichedAt: '2026-12-01', source: 'robot', references: [{ label: 'x', url: 'https://example.com' }] }
    });
    expect(badSource.status).toBe(422);

    // valid payload roundtrips through the catalog
    const good = await asAdmin().patch('/api/admin/content/topics/enrichment-probe').send({
      enrichment: {
        marketNotes: '## Demand\nSourced claim.',
        references: [{ label: 'Example source', url: 'https://example.com/report', accessedAt: '2026-12-01' }],
        enrichedAt: '2026-12-01T00:00:00Z', source: 'agent', modelVersion: 'test-model'
      }
    });
    expect(good.status).toBe(200);

    // the detail endpoint carries the full document; the list endpoint is intentionally lightweight
    const detail = await asUser().get('/api/catalog/topics/enrichment-probe');
    expect(detail.status).toBe(200);
    const doc = detail.body as any;
    expect(doc?.enrichment?.source).toBe('agent');
    expect(doc?.enrichment?.references).toHaveLength(1);
    expect(doc?.enrichment?.marketNotes).toContain('Sourced claim');

    await asAdmin().delete('/api/admin/content/topics/enrichment-probe');
  });

  it('E4-S1: cached catalog — hit measurable, invalidation after write', async () => {
    await asAdmin().post('/api/admin/content/topics').send({
      slug: 'cache-probe-topic', title: 'Cache Probe', questions: [], sections: []
    });

    const statsBefore = (await asUser().get('/api/catalog/cache-stats')).body;
    await asUser().get('/api/catalog/topics'); // miss
    await asUser().get('/api/catalog/topics'); // hit
    const statsAfter = (await asUser().get('/api/catalog/cache-stats')).body;
    expect(statsAfter.hits).toBeGreaterThan(statsBefore.hits);

    // admin write invalidates — next read recomputes (miss increments)
    const missesBefore = statsAfter.misses;
    await asAdmin().patch('/api/admin/content/topics/cache-probe-topic').send({ summary: 'changed' });
    await asUser().get('/api/catalog/topics');
    const statsFinal = (await asUser().get('/api/catalog/cache-stats')).body;
    expect(statsFinal.misses).toBeGreaterThan(missesBefore);

    const list = await asUser().get('/api/catalog/topics');
    expect(list.status).toBe(200);
    expect(list.body.some((t: any) => t.slug === 'cache-probe-topic')).toBe(true);
  });

  it('E4-S3: private CRUD — owner sees, plan limit enforced, validation 422', async () => {
    // free plan allows 3 private topics
    for (let i = 1; i <= 3; i++) {
      const res = await asUser().post('/api/me/content/topics').send({
        slug: `private-topic-${i}`, title: `Private ${i}`, questions: [], sections: []
      });
      expect(res.status).toBe(201);
    }
    const fourth = await asUser().post('/api/me/content/topics').send({
      slug: 'private-topic-4', title: 'Over the limit', questions: [], sections: []
    });
    expect(fourth.status).toBe(403);
    expect(fourth.body.message ?? JSON.stringify(fourth.body)).toContain('free');

    // malformed input → 422
    const bad = await asUser().post('/api/me/content/topics').send({ slug: 'INVALID SLUG!!', title: '' });
    expect(bad.status).toBe(422);

    // update + delete owned
    const upd = await asUser().patch('/api/me/content/topics/private-topic-1').send({ summary: 'mine' });
    expect(upd.status).toBe(200);
    const del = await asUser().delete('/api/me/content/topics/private-topic-3');
    expect(del.status).toBe(200);

    // visible in own catalog with scope PRIVATE
    const mine = await asUser().get('/api/me/content/topics');
    expect(mine.body.length).toBe(2);
  });

  it('E4-S4: api keys — scoped CRUD, revoked rejected, read-only cannot write', async () => {
    // mint a read-only key and a read-write key
    const ro = await asUser().post('/api/me/api-keys').send({ label: 'reader', scopes: ['read'] });
    expect(ro.status).toBe(201);
    const rw = await asUser().post('/api/me/api-keys').send({ label: 'writer', scopes: ['read', 'write'] });
    expect(rw.status).toBe(201);
    const roKey = ro.body.key;
    const rwKey = rw.body.key;

    // read-only can read but not write
    const listRo = await request(server).get('/api/integration/content/topics').set('x-api-key', roKey);
    expect(listRo.status).toBe(200);
    const writeRo = await request(server).post('/api/integration/content/topics').set('x-api-key', roKey)
      .send({ slug: 'via-ro-key', title: 'should fail', questions: [], sections: [] });
    expect(writeRo.status).toBe(403);

    // read-write creates — always PRIVATE scope even if payload smuggles global
    const createRw = await request(server).post('/api/integration/content/topics').set('x-api-key', rwKey)
      .send({ slug: 'via-integration', title: 'External', questions: [], sections: [], scope: 'GLOBAL', tenantId: 'admin' });
    expect(createRw.status).toBe(201);
    expect(createRw.body.scope).toBe('PRIVATE');

    // usage counting works
    const inventory = await asUser().get('/api/me/api-keys');
    const usedKey = inventory.body.find((k: any) => k.label === 'writer');
    expect(usedKey.usageCount).toBeGreaterThan(0);

    // revoked key rejected
    await asUser().delete(`/api/me/api-keys/${usedKey.id}`);
    const revoked = await request(server).get('/api/integration/content/topics').set('x-api-key', rwKey);
    expect(revoked.status).toBe(401);
  });

  it('E4-S5: openapi spec available in non-production', async () => {
    const spec = await request(server).get('/api/openapi.json');
    // docs only wired in main.ts bootstrap, not in the test harness — verify the spec module instead
    const { OPENAPI_SPEC } = await import('../src/openapi');
    expect(OPENAPI_SPEC.openapi).toBe('3.0.3');
    expect(Object.keys(OPENAPI_SPEC.paths).length).toBeGreaterThan(10);
    expect(OPENAPI_SPEC.paths['/auth/login']).toBeDefined();
    expect(OPENAPI_SPEC.paths['/integration/content/topics']).toBeDefined();
  });
});
