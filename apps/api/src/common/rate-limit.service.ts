import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  limit: number;
}

interface StoreLike {
  incr(key: string, ttlSeconds: number): Promise<number>;
}

class InMemoryStore implements StoreLike {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  async incr(key: string, ttlSeconds: number): Promise<number> {
    const now = Date.now();
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt < now) {
      this.hits.set(key, { count: 1, resetAt: now + ttlSeconds * 1000 });
      return 1;
    }
    entry.count += 1;
    return entry.count;
  }
}

class RedisStore implements StoreLike {
  constructor(private readonly client: any) {}

  async incr(key: string, ttlSeconds: number): Promise<number> {
    const count = await this.client.incr(key);
    if (count === 1) await this.client.expire(key, ttlSeconds);
    return count;
  }
}

/**
 * Fixed-window limiter keyed by bucket+identity. shadow mode logs violations
 * without blocking (measure first at launch); enforce mode rejects.
 * Falls back to in-memory when Redis is unavailable — the feature degrades,
 * it never hard-fails the request path.
 */
@Injectable()
export class RateLimitService {
  private readonly mode = process.env.RATE_LIMIT_MODE === 'enforce' ? 'enforce' : 'shadow';
  private readonly store: StoreLike;

  constructor() {
    const host = process.env.REDIS_HOST;
    if (host) {
      try {
        // lazy require so tests without redis never touch the driver
        const { Redis } = require('ioredis');
        const client = new Redis({
          host,
          port: Number(process.env.REDIS_PORT ?? 6379),
          lazyConnect: true,
          maxRetriesPerRequest: 0,
          retryStrategy: () => null
        });
        client.connect().catch(() => undefined);
        this.store = new RedisStore(client);
      } catch {
        this.store = new InMemoryStore();
      }
    } else {
      this.store = new InMemoryStore();
    }
  }

  async check(bucket: string, identity: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
    const key = `rl:${bucket}:${identity}`;
    let count: number;
    try {
      count = await this.store.incr(key, windowSeconds);
    } catch {
      count = 1; // store failure must not block traffic
    }
    const allowed = count <= limit;
    if (!allowed) {
      const action = this.mode === 'enforce' ? 'BLOCKED' : 'shadow-would-block';
      console.warn(`[rate-limit:${action}] bucket=${bucket} identity=${identity} count=${count} limit=${limit}`);
      if (this.mode === 'enforce') {
        throw new HttpException('too many requests', HttpStatus.TOO_MANY_REQUESTS);
      }
    }
    return { allowed: true, count, limit };
  }
}
