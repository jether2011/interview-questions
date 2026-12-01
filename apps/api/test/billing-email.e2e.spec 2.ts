import 'reflect-metadata';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import Stripe from 'stripe';
import { AppModule } from '../src/app.module';
import { BillingService } from '../src/billing/billing.service';
import { QueueService } from '../src/queue/queue.service';

const WEBHOOK_SECRET = 'whsec_test_secret_for_signing';
const stripe = new Stripe('sk_test_fake');

function signedPayload(event: object): { body: string; signature: string } {
  const body = JSON.stringify(event);
  const signature = (stripe.webhooks as any).generateTestHeaderString({
    payload: body,
    secret: WEBHOOK_SECRET
  });
  return { body, signature };
}

function subEvent(id: string, tenantId: string, status: string, overrides: object = {}) {
  return {
    id,
    type: 'customer.subscription.updated',
    data: {
      object: {
        id: `sub_${tenantId}`,
        customer: 'cus_test',
        status,
        metadata: { tenantId },
        cancel_at_period_end: false,
        current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 3600,
        items: { data: [{ price: { id: 'price_premium' } }] },
        ...overrides
      }
    }
  };
}

describe('E6+E7 billing and email acceptance', () => {
  let mongod: MongoMemoryServer;
  let app: INestApplication;
  let server: any;
  let billing: BillingService;
  let queue: QueueService;
  let userCookies: string[] = [];
  let csrf = '';

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGO_URL = mongod.getUri('e6-test');
    process.env.JWT_SECRET = 'e6-test-secret-key-material-0123456789012';
    process.env.JWT_ISSUER = 'https://api.jinterviewlab.com';
    process.env.JWT_AUDIENCE = 'jinterview-api';
    process.env.PAYMENT_PROVIDER = 'stripe';
    process.env.STRIPE_SECRET_KEY = 'sk_test_fake';
    process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_SECRET;
    process.env.RATE_LIMIT_MODE = 'shadow';
    delete process.env.REDIS_HOST;

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication({ rawBody: true });
    app.setGlobalPrefix('api', { exclude: ['health'] });
    (app.getHttpAdapter().getInstance() as any).set('trust proxy', true);
    const cookieParser = (await import('cookie-parser')).default;
    app.use(cookieParser());
    await app.init();
    server = app.getHttpServer();
    billing = moduleRef.get(BillingService);
    queue = moduleRef.get(QueueService);

    // seed plans + wire a price id for premium
    await billing.seedPlans();
    const { Plan } = await import('../src/billing/billing.schemas');
    const planModel = (billing as any).planModel;
    await planModel.updateOne({ key: 'premium' }, { stripePriceId: 'price_premium' }).exec();

    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.2.0.1')
      .send({ email: 'buyer@example.com', password: 'buyer password here' });
    const login = await request(server).post('/api/auth/login').set('X-Forwarded-For', '10.2.0.1')
      .send({ email: 'buyer@example.com', password: 'buyer password here' });
    userCookies = login.headers['set-cookie'] as unknown as string[];
    csrf = decodeURIComponent(userCookies.find((c) => c.startsWith('jt_csrf='))!.split(';')[0].split('=')[1]);
  });

  afterAll(async () => {
    await app?.close();
    await mongod?.stop();
  });

  const asUser = () => {
    const a = request(server);
    const wrap = (m: string) => (url: string) => (a as any)[m](url)
      .set('Cookie', userCookies).set('X-CSRF-Token', csrf).set('X-Forwarded-For', '10.2.0.1');
    return { get: wrap('get'), post: wrap('post') };
  };

  it('E6-S1: premium-only route rejects free user with upgrade-prompt payload', async () => {
    const res = await asUser().get('/api/ai/status');
    expect(res.status).toBe(403);
    expect(res.body.code ?? res.body.message?.code).toBe('UPGRADE_REQUIRED');
    const body = JSON.stringify(res.body);
    expect(body).toContain('premium');
    expect(body).toContain('/pricing');
  });

  it('E6-S3: webhook rejects bad signatures — no state change possible', async () => {
    const tenantProbe = 'buyer-tenant';
    const { body } = signedPayload(subEvent('evt_bad', tenantProbe, 'active'));
    const res = await request(server)
      .post('/api/webhooks/stripe')
      .set('content-type', 'application/json')
      .set('stripe-signature', 't=1,v1=invalidsignature')
      .send(body);
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it('E6-S3: valid subscription event upgrades entitlement; replay is no-op', async () => {
    // discover the buyer tenantId via /auth/me
    const me = await asUser().get('/api/auth/me');
    const tenantId = me.body.tenantId;

    const evt = subEvent('evt_upgrade_1', tenantId, 'active');
    const { body, signature } = signedPayload(evt);
    const first = await request(server)
      .post('/api/webhooks/stripe')
      .set('content-type', 'application/json')
      .set('stripe-signature', signature)
      .send(body);
    expect(first.status).toBe(200);
    expect(first.body.processed).toBe(true);

    // entitlement now premium — the demo route opens
    const ai = await asUser().get('/api/ai/status');
    expect(ai.status).toBe(200);

    // replayed event is a no-op
    const replay = await request(server)
      .post('/api/webhooks/stripe')
      .set('content-type', 'application/json')
      .set('stripe-signature', signature)
      .send(body);
    expect(replay.body.processed).toBe(false);
  });

  it('E6-S3: cancellation at period end keeps access until then (grace policy)', async () => {
    const me = await asUser().get('/api/auth/me');
    const tenantId = me.body.tenantId;

    // cancel_at_period_end=true but period end in the future — access continues
    const evt = subEvent('evt_cancel_1', tenantId, 'active', {
      cancel_at_period_end: true,
      current_period_end: Math.floor(Date.now() / 1000) + 15 * 24 * 3600
    });
    const { body, signature } = signedPayload(evt);
    await request(server).post('/api/webhooks/stripe')
      .set('content-type', 'application/json').set('stripe-signature', signature).send(body);

    const stillPremium = await asUser().get('/api/ai/status');
    expect(stillPremium.status).toBe(200);

    const sub = await asUser().get('/api/billing/subscription');
    expect(sub.body.cancelAtPeriodEnd).toBe(true);
  });

  it('E7-S1/E7-S3: templates render branded; registration schedules onboarding drip', async () => {
    const { welcomeEmail, paymentReceiptEmail } = await import('../src/email/templates');
    const welcome = welcomeEmail('Test', 'https://x');
    expect(welcome.html).toContain('JInterview Lab');
    expect(welcome.html).toContain('#ff6a2b');
    const receipt = paymentReceiptEmail('Premium', '$39.00', 'https://x');
    expect(receipt.subject).toContain('Premium');

    // registration earlier already triggered the drip — nudge job visible in queue
    const pending = queue.pending();
    expect(pending.some((j) => j.name === 'email.first-win-nudge')).toBe(true);
  });
});
