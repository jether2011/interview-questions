import { Injectable } from '@nestjs/common';

interface CacheStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  del(pattern: string): Promise<void>;
}

class InMemoryCache implements CacheStore {
  private readonly data = new Map<string, { value: string; expiresAt: number }>();

  async get(key: string) {
    const entry = this.data.get(key);
    if (!entry || entry.expiresAt < Date.now()) return null;
    return entry.value;
  }

  async set(key: string, value: string, ttlSeconds: number) {
    this.data.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async del(prefix: string) {
    for (const key of [...this.data.keys()]) {
      if (key.startsWith(prefix)) this.data.delete(key);
    }
  }
}

class RedisCache implements CacheStore {
  constructor(private readonly client: any) {}

  async get(key: string) {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds: number) {
    await this.client.set(key, value, 'EX', ttlSeconds);
  }

  async del(prefix: string) {
    let cursor = '0';
    do {
      const [next, keys] = await this.client.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
      cursor = next;
      if (keys.length) await this.client.del(...keys);
    } while (cursor !== '0');
  }
}

/**
 * Cache-aside service. Redis-backed in deployment, in-memory fallback —
 * a cache failure must never take the API down, just make it slower.
 */
@Injectable()
export class CacheService {
  private readonly store: CacheStore;
  hits = 0;
  misses = 0;

  constructor() {
    const host = process.env.REDIS_HOST;
    if (host) {
      try {
        const { Redis } = require('ioredis');
        const client = new Redis({
          host,
          port: Number(process.env.REDIS_PORT ?? 6379),
          lazyConnect: true,
          maxRetriesPerRequest: 0,
          retryStrategy: () => null
        });
        client.connect().catch(() => undefined);
        this.store = new RedisCache(client);
      } catch {
        this.store = new InMemoryCache();
      }
    } else {
      this.store = new InMemoryCache();
    }
  }

  /** cache-aside: compute on miss, store with ttl */
  async wrap<T>(key: string, ttlSeconds: number, compute: () => Promise<T>): Promise<T> {
    try {
      const cached = await this.store.get(key);
      if (cached !== null) {
        this.hits += 1;
        return JSON.parse(cached) as T;
      }
    } catch {
      // cache read failure → fall through to compute
    }
    this.misses += 1;
    const value = await compute();
    try {
      await this.store.set(key, JSON.stringify(value), ttlSeconds);
    } catch {
      // cache write failure is acceptable
    }
    return value;
  }

  async invalidate(prefix: string): Promise<void> {
    try {
      await this.store.del(prefix);
    } catch {
      // invalidation failure means stale data for at most one TTL — acceptable
    }
  }

  stats() {
    return { hits: this.hits, misses: this.misses };
  }
}
