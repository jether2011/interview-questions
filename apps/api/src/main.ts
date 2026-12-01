import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { loadConfig } from './config';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  // Fail fast before opening any port: the service never boots half-configured.
  const config = loadConfig();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['error', 'warn', 'log'],
    rawBody: true // stripe webhook signature verification requires the raw payload
  });

  // Trust only the backend-proxy exact IPs for X-Forwarded-For resolution.
  app.set('trust proxy', config.trustedProxies.length > 0 ? config.trustedProxies : false);

  // Security headers (helmet-equivalent baseline).
  app.use((req: any, res: any, next: any) => {
    res.setHeader('x-content-type-options', 'nosniff');
    res.setHeader('x-frame-options', 'DENY');
    res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
    res.setHeader('permissions-policy', 'camera=(), microphone=(), geolocation=()');
    res.removeHeader('x-powered-by');
    next();
  });

  // Strict CORS: exact origins only, no wildcards.
  app.enableCors({
    origin: config.corsAllowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
  });

  app.use(cookieParser());

  app.setGlobalPrefix('api', { exclude: ['health'] });

  // OpenAPI — dev/staging only, hard-disabled in production (E4-S5).
  // Hand-maintained spec: @nestjs/swagger v12 is alpha-only; see openapi.ts.
  if (config.apiDocsEnabled && config.nodeEnv !== 'production') {
    const { OPENAPI_SPEC } = await import('./openapi');
    app.getHttpAdapter().get('/api/openapi.json', (_req: any, res: any) => res.json(OPENAPI_SPEC));
    console.log('openapi spec enabled at /api/openapi.json');
  }

  await app.listen(config.port, '0.0.0.0');
  console.log(`jinterview-api listening on :${config.port} (${config.nodeEnv})`);
}

bootstrap();
