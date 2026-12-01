import 'reflect-metadata';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { RecallState } from '../src/practice/recall.schema';

describe('E5-S3 practice recall acceptance', () => {
  let mongod: MongoMemoryServer;
  let app: INestApplication;
  let server: any;

  const userCookies: string[] = [];
  const otherCookies: string[] = [];
  const adminCookies: string[] = [];
  let csrfUser = '';
  let csrfOther = '';
  let csrfAdmin = '';

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGO_URL = mongod.getUri('e5-practice-test');
    process.env.JWT_SECRET = 'e5-practice-test-secret-key-material-0123456789';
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

    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.7.0.1')
      .send({ email: 'user@example.com', password: 'user password here' });
    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.7.0.2')
      .send({ email: 'other@example.com', password: 'other password here' });
    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.7.0.3')
      .send({ email: 'admin@example.com', password: 'admin password here' });

    const logins = await Promise.all([
      request(server).post('/api/auth/login').set('X-Forwarded-For', '10.7.0.1')
        .send({ email: 'user@example.com', password: 'user password here' }),
      request(server).post('/api/auth/login').set('X-Forwarded-For', '10.7.0.2')
        .send({ email: 'other@example.com', password: 'other password here' }),
      request(server).post('/api/auth/login').set('X-Forwarded-For', '10.7.0.3')
        .send({ email: 'admin@example.com', password: 'admin password here' })
    ]);

    const pick = (cookies: any, prefix: string) =>
      (cookies as unknown as string[]).find((c) => c.startsWith(prefix))!;
    for (const c of logins[0]!.headers['set-cookie'] as unknown as string[]) userCookies.push(c);
    for (const c of logins[1]!.headers['set-cookie'] as unknown as string[]) otherCookies.push(c);
    for (const c of logins[2]!.headers['set-cookie'] as unknown as string[]) adminCookies.push(c);
    csrfUser = decodeURIComponent(pick(logins[0]!.headers['set-cookie'], 'jt_csrf=').split(';')[0].split('=')[1]);
    csrfOther = decodeURIComponent(pick(logins[1]!.headers['set-cookie'], 'jt_csrf=').split(';')[0].split('=')[1]);
    csrfAdmin = decodeURIComponent(pick(logins[2]!.headers['set-cookie'], 'jt_csrf=').split(';')[0].split('=')[1]);

    const created = await request(server).post('/api/admin/content/topics')
      .set('Cookie', adminCookies).set('X-CSRF-Token', csrfAdmin).set('X-Forwarded-For', '10.7.0.3')
      .send({
        slug: 'practice-topic',
        title: 'Practice Topic',
        questions: [
          { question: 'What is the correctness boundary?', answer: 'State the invariant first.', category: 'architecture' },
          { question: 'How do you measure it?', answer: 'Measure production behavior.', category: 'operations' }
        ],
        sections: []
      });
    expect(created.status).toBe(201);
  });

  afterAll(async () => {
    await app?.close();
    await mongod?.stop();
  });

  const asUser = () => {
    const a = request(server);
    const wrap = (m: string) => (url: string) => (a as any)[m](url)
      .set('Cookie', userCookies).set('X-CSRF-Token', csrfUser).set('X-Forwarded-For', '10.7.0.1');
    return { get: wrap('get'), post: wrap('post') };
  };
  const asOther = () => {
    const a = request(server);
    const wrap = (m: string) => (url: string) => (a as any)[m](url)
      .set('Cookie', otherCookies).set('X-CSRF-Token', csrfOther).set('X-Forwarded-For', '10.7.0.2');
    return { get: wrap('get'), post: wrap('post') };
  };

  it('persists confidence ratings as spaced-repetition state per user', async () => {
    const empty = await asUser().get('/api/me/practice/topics/practice-topic/recall');
    expect(empty.status).toBe(200);
    expect(empty.body).toEqual([]);

    const first = await asUser().post('/api/me/practice/topics/practice-topic/rate')
      .send({ questionIndex: 0, rating: 'good' });
    expect(first.status).toBe(201);
    expect(first.body.questionIndex).toBe(0);
    expect(first.body.lastRating).toBe('good');
    expect(first.body.reps).toBe(1);
    expect(first.body.intervalMs).toBe(2 * 24 * 60 * 60 * 1000);
    expect(new Date(first.body.dueAt).getTime()).toBeGreaterThan(Date.now());

    const states = await asUser().get('/api/me/practice/topics/practice-topic/recall');
    expect(states.status).toBe(200);
    expect(states.body).toHaveLength(1);
    expect(states.body[0].question).toBe('What is the correctness boundary?');
    expect(states.body[0].questionKey).toBe(first.body.questionKey);

    const second = await asUser().post('/api/me/practice/topics/practice-topic/rate')
      .send({ questionIndex: 0, rating: 'hard' });
    expect(second.status).toBe(201);
    expect(second.body.reps).toBe(2);
    expect(second.body.intervalMs).toBe(Math.round(first.body.intervalMs * 1.2));

    // Another tenant never sees this user's recall state.
    const otherStates = await asOther().get('/api/me/practice/topics/practice-topic/recall');
    expect(otherStates.status).toBe(200);
    expect(otherStates.body).toEqual([]);
  });

  it('returns due recall items with current question positions', async () => {
    const rated = await asUser().post('/api/me/practice/topics/practice-topic/rate')
      .send({ questionIndex: 1, rating: 'again' });
    expect(rated.status).toBe(201);

    const recallModel = app.get(getModelToken(RecallState.name));
    await recallModel.updateOne(
      { topicSlug: 'practice-topic', questionKey: rated.body.questionKey },
      { $set: { dueAt: new Date(Date.now() - 1000) } }
    ).exec();

    const due = await asUser().get('/api/me/practice/due');
    expect(due.status).toBe(200);
    const item = due.body.find((x: any) => x.questionKey === rated.body.questionKey);
    expect(item).toBeDefined();
    expect(item.questionIndex).toBe(1);
    expect(item.question).toBe('How do you measure it?');

    const otherDue = await asOther().get('/api/me/practice/due');
    expect(otherDue.status).toBe(200);
    expect(otherDue.body).toEqual([]);
  });

  it('rejects malformed ratings and unknown question positions with 422', async () => {
    const badRating = await asUser().post('/api/me/practice/topics/practice-topic/rate')
      .send({ questionIndex: 0, rating: 'perfect' });
    expect(badRating.status).toBe(422);

    const badIndex = await asUser().post('/api/me/practice/topics/practice-topic/rate')
      .send({ questionIndex: 99, rating: 'good' });
    expect(badIndex.status).toBe(422);
  });
});
