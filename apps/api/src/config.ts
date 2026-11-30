/**
 * Fail-fast environment configuration (E0-S4).
 * Missing required variables crash the process at boot with a clear error —
 * the service never starts half-configured.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optional(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim() !== '' ? value : fallback;
}

export interface ApiConfig {
  nodeEnv: string;
  port: number;
  mongoUrl: string;
  redisHost: string;
  redisPort: number;
  jwtSecret: string;
  jwtIssuer: string;
  jwtAudience: string;
  trustedProxies: string[];
  corsAllowedOrigins: string[];
  apiDocsEnabled: boolean;
  rateLimitMode: 'shadow' | 'enforce';
  paymentProvider: 'stripe' | 'none';
  mailEnabled: boolean;
}

export function loadConfig(): ApiConfig {
  return {
    nodeEnv: optional('NODE_ENV', 'development'),
    port: Number(optional('PORT', '4000')),
    mongoUrl: required('MONGO_URL'),
    redisHost: optional('REDIS_HOST', 'localhost'),
    redisPort: Number(optional('REDIS_PORT', '6379')),
    jwtSecret: required('JWT_SECRET'),
    jwtIssuer: optional('JWT_ISSUER', 'https://api.jinterviewlab.com'),
    jwtAudience: optional('JWT_AUDIENCE', 'jinterview-api'),
    trustedProxies: optional('TRUSTED_PROXIES', '').split(',').map((s) => s.trim()).filter(Boolean),
    corsAllowedOrigins: optional('CORS_ALLOWED_ORIGINS', 'http://localhost:3000').split(',').map((s) => s.trim()).filter(Boolean),
    apiDocsEnabled: optional('API_DOCS_ENABLED', 'true') === 'true',
    rateLimitMode: optional('RATE_LIMIT_MODE', 'shadow') === 'enforce' ? 'enforce' : 'shadow',
    paymentProvider: optional('PAYMENT_PROVIDER', 'none') === 'stripe' ? 'stripe' : 'none',
    mailEnabled: optional('MAIL_ENABLED', 'false') === 'true'
  };
}
