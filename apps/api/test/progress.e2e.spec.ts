import 'reflect-metadata';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('user progress persistence (/me/progress)', () => {
  let mongod: MongoMemoryServer;
  let app: INestApplication;
  let server: any;

  const userCookies: string[] = [];
  const otherCookies: string[] = [];
  let csrfUser = '';
  let csrfOther = '';

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGO_URL = mongod.getUri('progress-test');
    process.env.JWT_SECRET = 'progress-test-secret-key-material-0123456789abcd';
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

    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.9.0.1')
      .send({ email: 'user@example.com', password: 'user password here' });
    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.9.0.2')
      .send({ email: 'other@example.com', password: 'other password here' });
    const l1 = await request(server).post('/api/auth/login').set('X-Forwarded-For', '10.9.0.1')
      .send({ email: 'user@example.com', password: 'user password here' });
    const l2 = await request(server).post('/api/auth/login').set('X-Forwarded-For', '10.9.0.2')
      .send({ email: 'other@example.com', password: 'other password here' });
    for (const c of l1.headers['set-cookie'] as unknown as string[]) userCookies.push(c);
    for (const c of l2.headers['set-cookie'] as unknown as string[]) otherCookies.push(c);
    const pick = (cookies: any, prefix: string) => (cookies as unknown as string[]).find((c) => c.startsWith(prefix))!;
    csrfUser = decodeURIComponent(pick(l1.headers['set-cookie'], 'jt_csrf=').split(';')[0].split('=')[1]);
    csrfOther = decodeURIComponent(pick(l2.headers['set-cookie'], 'jt_csrf=').split(';')[0].split('=')[1]);
  });

  afterAll(async () => {
    await app?.close();
    await mongod?.stop();
  });

  it('requires authentication', async () => {
    const res = await request(server).get('/api/me/progress');
    expect(res.status).toBe(401);
  });

  it('round-trips a question-done entry', async () => {
    const put = await request(server)
      .put('/api/me/progress/question-done/java-fundamentals%3Ahash123')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser)
      .send({ value: { done: true } });
    expect(put.status).toBe(200);
    const list = await request(server).get('/api/me/progress').set('Cookie', userCookies);
    expect(list.status).toBe(200);
    const entry = (list.body as any[]).find((e) => e.kind === 'question-done');
    expect(entry).toBeDefined();
    expect(entry.key).toBe('java-fundamentals:hash123');
  });

  it('upserts are idempotent per (kind, key)', async () => {
    await request(server).put('/api/me/progress/topic-status/java-fundamentals')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).send({ value: { status: 'learning' } });
    await request(server).put('/api/me/progress/topic-status/java-fundamentals')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).send({ value: { status: 'done' } });
    const list = await request(server).get('/api/me/progress?kind=topic-status').set('Cookie', userCookies);
    const entries = (list.body as any[]).filter((e) => e.key === 'java-fundamentals');
    expect(entries.length).toBe(1);
    expect(entries[0].value.status).toBe('done');
  });

  it('stores checklist state and whiteboard scenes', async () => {
    const cl = await request(server).put('/api/me/progress/scenario-checklist/uber')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).send({ value: { checked: [0, 2, 4] } });
    expect(cl.status).toBe(200);
    const wb = await request(server).put('/api/me/progress/whiteboard/uber')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser)
      .send({ value: { elements: [{ id: 'rect1', type: 'rectangle' }], appState: { viewBackgroundColor: '#fff' }, files: {} } });
    expect(wb.status).toBe(200);
  });

  it('rejects invalid shapes with 422', async () => {
    const badStatus = await request(server).put('/api/me/progress/topic-status/x')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).send({ value: { status: 'bogus' } });
    expect(badStatus.status).toBe(422);
    const badWb = await request(server).put('/api/me/progress/whiteboard/x')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).send({ value: { elements: 'not-an-array' } });
    expect(badWb.status).toBe(422);
    const badKind = await request(server).put('/api/me/progress/nope-kind/x')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).send({ value: { done: true } });
    expect(badKind.status).toBe(422);
  });

  it('users cannot see each other\u2019s progress', async () => {
    const list = await request(server).get('/api/me/progress').set('Cookie', otherCookies);
    expect(list.status).toBe(200);
    expect((list.body as any[]).length).toBe(0);
  });

  it('delete removes an entry', async () => {
    const del = await request(server).delete('/api/me/progress/question-done/java-fundamentals%3Ahash123')
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser);
    expect(del.status).toBe(200);
    const list = await request(server).get('/api/me/progress').set('Cookie', userCookies);
    expect((list.body as any[]).find((e) => e.kind === 'question-done')).toBeUndefined();
  });
});
