import 'reflect-metadata';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { BillingService } from '../src/billing/billing.service';
import { AiService } from '../src/ai/ai.service';

describe('E8 ai premium acceptance', () => {
  let mongod: MongoMemoryServer;
  let app: INestApplication;
  let server: any;
  let billing: BillingService;
  let aiService: AiService;
  let cookies: string[] = [];
  let csrf = '';
  let tenantId = '';

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGO_URL = mongod.getUri('e8-test');
    process.env.JWT_SECRET = 'e8-test-secret-key-material-0123456789012';
    process.env.JWT_ISSUER = 'https://api.jinterviewlab.com';
    process.env.JWT_AUDIENCE = 'jinterview-api';
    process.env.PAYMENT_PROVIDER = 'stripe';
    process.env.STRIPE_SECRET_KEY = 'sk_test_fake';
    process.env.RATE_LIMIT_MODE = 'shadow';
    delete process.env.REDIS_HOST;
    delete process.env.OPENAI_API_KEY; // forces fallback — chaos baseline

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication({ rawBody: true });
    app.setGlobalPrefix('api', { exclude: ['health'] });
    (app.getHttpAdapter().getInstance() as any).set('trust proxy', true);
    const cookieParser = (await import('cookie-parser')).default;
    app.use(cookieParser());
    await app.init();
    server = app.getHttpServer();
    billing = moduleRef.get(BillingService);
    aiService = moduleRef.get(AiService);
    await billing.seedPlans();

    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.3.0.1')
      .send({ email: 'premium@example.com', password: 'premium pass here' });
    const login = await request(server).post('/api/auth/login').set('X-Forwarded-For', '10.3.0.1')
      .send({ email: 'premium@example.com', password: 'premium pass here' });
    cookies = login.headers['set-cookie'] as unknown as string[];
    csrf = decodeURIComponent(cookies.find((c) => c.startsWith('jt_csrf='))!.split(';')[0].split('=')[1]);
    const me = await request(server).get('/api/auth/me').set('Cookie', cookies);
    tenantId = me.body.tenantId;

    // upgrade to premium directly in subscription state (simulating webhook effect)
    const subModel = (billing as any).subModel;
    await subModel.updateOne({ tenantId }, {
      $set: { planKey: 'premium', status: 'active', currentPeriodEnd: new Date(Date.now() + 30 * 86400000) }
    }, { upsert: true }).exec();
  });

  afterAll(async () => {
    await app?.close();
    await mongod?.stop();
  });

  const asUser = () => {
    const a = request(server);
    const wrap = (m: string) => (url: string) => (a as any)[m](url)
      .set('Cookie', cookies).set('X-CSRF-Token', csrf).set('X-Forwarded-For', '10.3.0.1');
    return { get: wrap('get'), post: wrap('post') };
  };

  it('E8-S1 chaos: provider failure degrades gracefully — never hard-fails', async () => {
    // no OPENAI_API_KEY + unresolvable network — must still return a response
    const res = await asUser().post('/api/ai/evaluate').send({
      question: 'What is eventual consistency?',
      canonicalAnswer: 'Replicas converge given enough time without updates.',
      transcript: 'It means data is consistent eventually across nodes.'
    });
    expect(res.status).toBe(201); // POST default — importantly: NOT a 500
    expect(res.body.degraded).toBe(true);
    expect(res.body.feedback).toBeDefined();
  });

  it('E8-S1: usage is metered in the database per tenant+month', async () => {
    await asUser().post('/api/ai/evaluate').send({
      question: 'q', canonicalAnswer: 'a', transcript: 't'
    });
    const usage = await aiService.usage(tenantId);
    expect(usage).not.toBeNull();
    expect(usage!.requestCount).toBeGreaterThanOrEqual(2);
  });

  it('E8-S2: non-premium is rejected before any provider call', async () => {
    // downgrade to free — budget 0 → forbidden with upgrade path
    const subModel = (billing as any).subModel;
    await subModel.updateOne({ tenantId }, { $set: { planKey: 'free' } }).exec();
    const res = await asUser().post('/api/ai/evaluate').send({
      question: 'q', canonicalAnswer: 'a', transcript: 't'
    });
    expect(res.status).toBe(403);
    // restore premium for other tests
    await subModel.updateOne({ tenantId }, { $set: { planKey: 'premium' } }).exec();
  });

  it('E8-S3/S4: generation + narration endpoints respond structurally', async () => {
    const gen = await asUser().post('/api/ai/generate-questions').send({
      topic: 'distributed locking', objective: 'senior depth'
    });
    expect([200, 201]).toContain(gen.status);
    expect(gen.body.generated).toBeDefined();

    const narration = await asUser().post('/api/ai/narration-script').send({
      lessonTitle: 'Food delivery system design',
      steps: [{ title: 'Bound the marketplace' }, { title: 'Ledger boundary' }]
    });
    expect([200, 201]).toContain(narration.status);
    expect(narration.body.script).toBeDefined();
  });
});
