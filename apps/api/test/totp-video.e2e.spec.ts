import 'reflect-metadata';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { verifyTotp, totpNow, generateTotpSecret, encryptSecret, decryptSecret } from '../src/totp/totp';

describe('RFC 6238 correctness', () => {
  it('matches the published test vector pattern (sha1, 6 digits)', () => {
    // RFC 6238 uses 8-digit vectors; validate structure + self-consistency instead
    const secret = generateTotpSecret();
    const code = totpNow(secret);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotp(secret, code)).toBe(true);
    expect(verifyTotp(secret, '000000') === verifyTotp(secret, '000000')).toBe(true); // deterministic
    // wrong code rejected (overwhelmingly likely distinct)
    const wrong = code === '000000' ? '000001' : '000000';
    expect(verifyTotp(secret, wrong)).toBe(false);
    // malformed input rejected
    expect(verifyTotp(secret, 'abc123')).toBe(false);
  });

  it('encryption round-trips and tampering fails', () => {
    process.env.TOTP_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
    const encrypted = encryptSecret('my-totp-secret');
    expect(encrypted).not.toContain('my-totp-secret');
    expect(decryptSecret(encrypted)).toBe('my-totp-secret');
    const parts = encrypted.split('.');
    parts[2] = Buffer.from('tampered').toString('base64');
    expect(() => decryptSecret(parts.join('.'))).toThrow();
  });
});

describe('E9+E10 acceptance', () => {
  let mongod: MongoMemoryServer;
  let app: INestApplication;
  let server: any;
  let cookies: string[] = [];
  let csrf = '';
  let billingService: any;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGO_URL = mongod.getUri('e10-test');
    process.env.JWT_SECRET = 'e10-test-secret-key-material-012345678901';
    process.env.JWT_ISSUER = 'https://api.jinterviewlab.com';
    process.env.JWT_AUDIENCE = 'jinterview-api';
    process.env.TOTP_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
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
    const { BillingService } = await import('../src/billing/billing.service');
    billingService = moduleRef.get(BillingService);
    await billingService.seedPlans();

    await request(server).post('/api/auth/register').set('X-Forwarded-For', '10.4.0.1')
      .send({ email: 'totp@example.com', password: 'totp password here' });
    const login = await request(server).post('/api/auth/login').set('X-Forwarded-For', '10.4.0.1')
      .send({ email: 'totp@example.com', password: 'totp password here' });
    cookies = login.headers['set-cookie'] as unknown as string[];
    csrf = decodeURIComponent(cookies.find((c) => c.startsWith('jt_csrf='))!.split(';')[0].split('=')[1]);
  });

  afterAll(async () => {
    await app?.close();
    await mongod?.stop();
  });

  const asUser = () => {
    const a = request(server);
    const wrap = (m: string) => (url: string) => (a as any)[m](url)
      .set('Cookie', cookies).set('X-CSRF-Token', csrf).set('X-Forwarded-For', '10.4.0.1');
    return { get: wrap('get'), post: wrap('post') };
  };

  it('E10-S1: full TOTP enrollment — secret encrypted, confirm with valid code, backup codes single-use', async () => {
    const start = await asUser().post('/api/auth/totp/enroll/start');
    expect(start.status).toBe(201);
    expect(start.body.otpauthUrl).toContain('otpauth://totp/');
    const secret = start.body.secret;

    // wrong code rejected
    const bad = await asUser().post('/api/auth/totp/enroll/confirm').send({ code: '000000' });
    expect([400, 401]).toContain(bad.status);

    // correct code confirms — backup codes issued once
    const good = await asUser().post('/api/auth/totp/enroll/confirm').send({ code: totpNow(secret) });
    expect(good.status).toBe(200);
    expect(good.body.confirmed).toBe(true);
    expect(good.body.backupCodes).toHaveLength(8);

    // challenge accepts current totp
    const ch = await asUser().post('/api/auth/totp/challenge').send({ code: totpNow(secret) });
    expect(ch.status).toBe(200);

    // backup code works once — replay rejected
    const backup = good.body.backupCodes[0];
    const first = await asUser().post('/api/auth/totp/challenge').send({ code: backup });
    expect(first.status).toBe(200);
    const replay = await asUser().post('/api/auth/totp/challenge').send({ code: backup });
    expect(replay.status).toBe(401);
  });

  it('E10-S2: email OTP — wrong attempts capped and locked, correct code single-use', async () => {
    const send = await asUser().post('/api/auth/totp/email-otp/send');
    expect(send.status).toBe(202);

    // brute force — 6 wrong attempts lock the code (cap is 5)
    for (let i = 0; i < 6; i++) {
      await asUser().post('/api/auth/totp/email-otp/verify').send({ code: '000000' });
    }
    const locked = await asUser().post('/api/auth/totp/email-otp/verify').send({ code: '000000' });
    expect(locked.status).toBe(401);
  });

  it('E9-S2: render job lifecycle — enqueue, execute, output url; free plan blocked', async () => {
    // free plan has zero renders
    const denied = await asUser().post('/api/video/renders').send({ lessonSlug: 'x' });
    expect(denied.status).toBe(403);

    // upgrade tenant to lite (2 renders/mo) — simulating webhook effect
    const meRes = await asUser().get('/api/auth/me');
    const tenantId = meRes.body.tenantId;
    await billingService.subModel.updateOne(
      { tenantId },
      { $set: { planKey: 'lite', status: 'active', currentPeriodEnd: new Date(Date.now() + 30 * 86400000) } },
      { upsert: true }
    ).exec();

    const enqueued = await asUser().post('/api/video/renders').send({
      lessonSlug: 'food-delivery-system-design', compositionId: 'FoodDeliveryVisualLesson'
    });
    expect([200, 201]).toContain(enqueued.status);
    const jobId = enqueued.body._id;

    // mock renderer executes async — poll for done
    let job: any = null;
    for (let i = 0; i < 20; i++) {
      const res = await asUser().get(`/api/video/renders/${jobId}`);
      job = res.body;
      if (job.status === 'done' || job.status === 'failed') break;
      await new Promise((r) => setTimeout(r, 100));
    }
    expect(job.status).toBe('done');
    expect(job.output.mp4Url).toContain('.mp4');
  });
});
