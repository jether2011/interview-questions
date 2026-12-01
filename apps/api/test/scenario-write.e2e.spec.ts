import 'reflect-metadata';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('P2 scenario write surface acceptance', () => {
  let mongod: MongoMemoryServer;
  let app: INestApplication;
  let server: any;

  const userCookies: string[] = [];
  const otherCookies: string[] = [];
  const adminCookies: string[] = [];
  let csrfUser = '';
  let csrfAdmin = '';
  let rwKey = '';

  const validScenario = {
    slug: 'media-upload-pipeline',
    title: 'Media Upload Pipeline',
    summary: 'Design the upload path for a video platform.',
    level: 2,
    keyConcepts: ['multipart upload', 'transcoding pipeline'],
    steps: [
      { title: 'Clarify requirements', body: 'Scope upload size, formats, latency.' },
      { title: 'High-level design', body: 'Client uploads to object storage via presigned URLs.' }
    ],
    checklist: ['requirements quantified'],
    focus: ['client'],
    nodes: [
      { id: 'client', label: 'Client', sub: 'web/app', x: 70, y: 250, step: 0 },
      { id: 'storage', label: 'Object storage', sub: 'multipart', x: 420, y: 250, step: 1 }
    ],
    edges: [{ from: 'client', to: 'storage', label: 'PUT parts', step: 1 }],
    maturity: 'interactive'
  };

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGO_URL = mongod.getUri('p2-scenario-write-test');
    process.env.JWT_SECRET = 'p2-scenario-test-secret-key-material-0123456789';
    process.env.JWT_ISSUER = 'https://api.jinterviewlab.com';
    process.env.JWT_AUDIENCE = 'jinterview-api';
    process.env.ADMIN_EMAILS = 'admin@example.com';
    process.env.RATE_LIMIT_MODE = 'shadow';
    delete process.env.REDIS_HOST;

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api', { exclude: ['health'] });
    (app.getHttpAdapter().getInstance() as any).set('trust proxy', true);
    const cookieParser = (await import('cookie-parser')).default;
    app.use(cookieParser());
    await app.init();
    server = app.getHttpServer();

    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.8.0.1')
      .send({ email: 'user@example.com', password: 'user password here' });
    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.8.0.2')
      .send({ email: 'other@example.com', password: 'other password here' });
    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.8.0.3')
      .send({ email: 'admin@example.com', password: 'admin password here' });

    const logins = await Promise.all([
      request(server).post('/api/auth/login').set('X-Forwarded-For', '10.8.0.1')
        .send({ email: 'user@example.com', password: 'user password here' }),
      request(server).post('/api/auth/login').set('X-Forwarded-For', '10.8.0.2')
        .send({ email: 'other@example.com', password: 'other password here' }),
      request(server).post('/api/auth/login').set('X-Forwarded-For', '10.8.0.3')
        .send({ email: 'admin@example.com', password: 'admin password here' })
    ]);

    const pick = (cookies: any, prefix: string) =>
      (cookies as unknown as string[]).find((c) => c.startsWith(prefix))!;
    for (const c of logins[0]!.headers['set-cookie'] as unknown as string[]) userCookies.push(c);
    for (const c of logins[1]!.headers['set-cookie'] as unknown as string[]) otherCookies.push(c);
    for (const c of logins[2]!.headers['set-cookie'] as unknown as string[]) adminCookies.push(c);
    csrfUser = decodeURIComponent(pick(logins[0]!.headers['set-cookie'], 'jt_csrf=').split(';')[0].split('=')[1]);
    csrfAdmin = decodeURIComponent(pick(logins[2]!.headers['set-cookie'], 'jt_csrf=').split(';')[0].split('=')[1]);

    const rw = await request(server).post('/api/me/api-keys')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).set('X-Forwarded-For', '10.8.0.1')
      .send({ label: 'scenario-writer', scopes: ['read', 'write'] });
    expect(rw.status).toBe(201);
    rwKey = rw.body.key;
  });

  afterAll(async () => {
    await app?.close();
    await mongod?.stop();
  });

  it('creates a scenario via api key — scope structurally forced PRIVATE even when smuggling GLOBAL', async () => {
    const res = await request(server).post('/api/integration/content/scenarios').set('x-api-key', rwKey)
      .send({ ...validScenario, scope: 'GLOBAL', tenantId: 'admin', ownerId: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.scope).toBe('PRIVATE');

    const read = await request(server).get('/api/integration/content/scenarios/media-upload-pipeline').set('x-api-key', rwKey);
    expect(read.status).toBe(200);
    expect(read.body.scope).toBe('PRIVATE');
    expect(read.body.nodes).toHaveLength(2);
    expect(read.body.nodes[0].sub).toBe('web/app');

    const list = await request(server).get('/api/integration/content/scenarios').set('x-api-key', rwKey);
    expect(list.body.map((s: any) => s.slug)).toContain('media-upload-pipeline');
  });

  it('rejects broken geometry with 422 — duplicates, dangling edges, step bounds, empty steps', async () => {
    const dup = await request(server).post('/api/integration/content/scenarios').set('x-api-key', rwKey)
      .send({ ...validScenario, slug: 'bad-dup', nodes: [validScenario.nodes![0], validScenario.nodes![0]], edges: [] });
    expect(dup.status).toBe(422);
    expect(JSON.stringify(dup.body)).toContain('duplicate node id');

    const dangling = await request(server).post('/api/integration/content/scenarios').set('x-api-key', rwKey)
      .send({ ...validScenario, slug: 'bad-edge', edges: [{ from: 'client', to: 'nowhere', step: 1 }] });
    expect(dangling.status).toBe(422);
    expect(JSON.stringify(dangling.body)).toContain('unknown node');

    const outOfBounds = await request(server).post('/api/integration/content/scenarios').set('x-api-key', rwKey)
      .send({ ...validScenario, slug: 'bad-step', nodes: [{ ...validScenario.nodes![0], step: 9 }] });
    expect(outOfBounds.status).toBe(422);
    expect(JSON.stringify(outOfBounds.body)).toContain('out of bounds');

    const noSteps = await request(server).post('/api/integration/content/scenarios').set('x-api-key', rwKey)
      .send({ ...validScenario, slug: 'bad-nosteps', steps: [] });
    expect(noSteps.status).toBe(422);

    const badViewport = await request(server).post('/api/integration/content/scenarios').set('x-api-key', rwKey)
      .send({ ...validScenario, slug: 'bad-viewport', nodes: [{ ...validScenario.nodes![0], x: 99999 }] });
    expect(badViewport.status).toBe(422);

    const badSlug = await request(server).post('/api/integration/content/scenarios').set('x-api-key', rwKey)
      .send({ ...validScenario, slug: 'Not Kebab!' });
    expect(badSlug.status).toBe(422);
  });

  it('PATCH replaces arrays wholesale and revalidates geometry on the effective document', async () => {
    // replace steps wholesale with a single step — node storage at step 1 becomes out of bounds
    const shrink = await request(server).patch('/api/integration/content/scenarios/media-upload-pipeline').set('x-api-key', rwKey)
      .send({ steps: [{ title: 'Only step', body: 'one' }] });
    expect(shrink.status).toBe(422);
    expect(JSON.stringify(shrink.body)).toContain('out of bounds');

    // coherent wholesale replacement succeeds
    const ok = await request(server).patch('/api/integration/content/scenarios/media-upload-pipeline').set('x-api-key', rwKey)
      .send({
        steps: [
          { title: 'Clarify requirements', body: 'v2' },
          { title: 'High-level design', body: 'v2' }
        ],
        checklist: ['c1', 'c2'],
        title: 'Media Upload Pipeline v2'
      });
    expect(ok.status).toBe(200);

    const read = await request(server).get('/api/integration/content/scenarios/media-upload-pipeline').set('x-api-key', rwKey);
    expect(read.body.title).toBe('Media Upload Pipeline v2');
    expect(read.body.checklist).toEqual(['c1', 'c2']);
    expect(read.body.steps[0].body).toBe('v2');
    // untouched arrays survive the patch
    expect(read.body.nodes).toHaveLength(2);

    // scope/ownership cannot be escalated through the patch
    const esc = await request(server).patch('/api/integration/content/scenarios/media-upload-pipeline').set('x-api-key', rwKey)
      .send({ scope: 'GLOBAL', tenantId: 'admin' } as any);
    expect(esc.status).toBe(200);
    const after = await request(server).get('/api/integration/content/scenarios/media-upload-pipeline').set('x-api-key', rwKey);
    expect(after.body.scope).toBe('PRIVATE');
    expect(after.body.tenantId).not.toBe('admin');
  });

  it('is invisible across tenants — another key cannot read, patch, or delete it', async () => {
    const rw2 = await request(server).post('/api/me/api-keys')
      .set('Cookie', otherCookies).set('X-CSRF-Token', decodeURIComponent(
        (otherCookies.find((c) => c.startsWith('jt_csrf='))!).split(';')[0].split('=')[1]
      )).set('X-Forwarded-For', '10.8.0.2')
      .send({ label: 'other-writer', scopes: ['read', 'write'] });
    const otherKey = rw2.body.key;

    const list = await request(server).get('/api/integration/content/scenarios').set('x-api-key', otherKey);
    expect(list.status).toBe(200);
    expect(list.body.map((s: any) => s.slug)).not.toContain('media-upload-pipeline');

    const read = await request(server).get('/api/integration/content/scenarios/media-upload-pipeline').set('x-api-key', otherKey);
    expect(read.status).toBe(404);
    const patch = await request(server).patch('/api/integration/content/scenarios/media-upload-pipeline').set('x-api-key', otherKey)
      .send({ title: 'hijack' });
    expect(patch.status).toBe(404);
    const del = await request(server).delete('/api/integration/content/scenarios/media-upload-pipeline').set('x-api-key', otherKey);
    expect(del.status).toBe(404);

    // the catalog never exposes private scenarios to other tenants either
    const catalog = await request(server).get('/api/catalog/scenarios').set('Cookie', otherCookies);
    expect(catalog.status).toBe(200);
    expect(catalog.body.map((s: any) => s.slug)).not.toContain('media-upload-pipeline');
  });

  it('read-only keys cannot write scenarios', async () => {
    const ro = await request(server).post('/api/me/api-keys')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).set('X-Forwarded-For', '10.8.0.1')
      .send({ label: 'reader', scopes: ['read'] });
    const writeRo = await request(server).post('/api/integration/content/scenarios').set('x-api-key', ro.body.key)
      .send({ slug: 'ro-fail', title: 'nope' });
    expect(writeRo.status).toBe(403);
  });

  it('admin lane writes GLOBAL scenarios; non-admin is rejected; catalog serves the curated doc', async () => {
    const asUser = request(server).post('/api/admin/content/scenarios')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).set('X-Forwarded-For', '10.8.0.1')
      .send(validScenario);
    expect((await asUser).status).toBe(403);

    const created = await request(server).post('/api/admin/content/scenarios')
      .set('Cookie', adminCookies).set('X-CSRF-Token', csrfAdmin).set('X-Forwarded-For', '10.8.0.3')
      .send({ ...validScenario, slug: 'curated-rate-limiter', title: 'Rate Limiter (curated)' });
    expect(created.status).toBe(201);

    // duplicate slug in global scope rejected
    const dup = await request(server).post('/api/admin/content/scenarios')
      .set('Cookie', adminCookies).set('X-CSRF-Token', csrfAdmin).set('X-Forwarded-For', '10.8.0.3')
      .send({ ...validScenario, slug: 'curated-rate-limiter' });
    expect(dup.status).toBe(400);

    // geometry guard applies to the admin lane too
    const bad = await request(server).patch('/api/admin/content/scenarios/curated-rate-limiter')
      .set('Cookie', adminCookies).set('X-CSRF-Token', csrfAdmin).set('X-Forwarded-For', '10.8.0.3')
      .send({ steps: [{ title: 'one', body: 'one' }] });
    expect(bad.status).toBe(422);

    const patch = await request(server).patch('/api/admin/content/scenarios/curated-rate-limiter')
      .set('Cookie', adminCookies).set('X-CSRF-Token', csrfAdmin).set('X-Forwarded-For', '10.8.0.3')
      .send({ summary: 'curated summary', maturity: 'interactive' });
    expect(patch.status).toBe(200);

    // read API serves the updated GLOBAL doc to a regular user
    const catalog = await request(server).get('/api/catalog/scenarios').set('Cookie', userCookies);
    const doc = catalog.body.find((s: any) => s.slug === 'curated-rate-limiter');
    expect(doc).toBeDefined();
    expect(doc.summary).toBe('curated summary');
    expect(doc.scope).toBe('GLOBAL');

    // a private scenario never collides with or shadows the global one for other tenants
    const del = await request(server).delete('/api/admin/content/scenarios/curated-rate-limiter')
      .set('Cookie', adminCookies).set('X-CSRF-Token', csrfAdmin).set('X-Forwarded-For', '10.8.0.3');
    expect(del.status).toBe(200);
    const afterDelete = await request(server).get('/api/catalog/scenarios').set('Cookie', userCookies);
    expect(afterDelete.body.map((s: any) => s.slug)).not.toContain('curated-rate-limiter');
  });

  it('openapi spec documents the scenario write surface', async () => {
    const { OPENAPI_SPEC } = await import('../src/openapi');
    expect(OPENAPI_SPEC.paths['/integration/content/scenarios']).toBeDefined();
    expect(OPENAPI_SPEC.paths['/integration/content/scenarios/{slug}']).toBeDefined();
    expect(OPENAPI_SPEC.paths['/admin/content/scenarios']).toBeDefined();
    expect(OPENAPI_SPEC.paths['/admin/content/scenarios/{slug}']).toBeDefined();
    expect((OPENAPI_SPEC.components.schemas as any).ScenarioInput).toBeDefined();
  });
});
