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
    logger: ['error', 'warn', 'log']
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

  await app.listen(config.port, '0.0.0.0');
  console.log(`jinterview-api listening on :${config.port} (${config.nodeEnv})`);
}

bootstrap();
