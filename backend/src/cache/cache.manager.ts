import { LRUCache } from "lru-cache";
import type { Redis } from "ioredis";

export class CacheManager {
  private readonly lru: LRUCache<string, string>;

  public constructor(
    private readonly redis: Redis,
    private readonly ttlSeconds: number,
    lruMaxEntries: number
  ) {
    this.lru = new LRUCache<string, string>({
      max: lruMaxEntries,
      ttl: ttlSeconds * 1000
    });
  }

  /**
   * Layer 1 → LRU, Layer 2 → Redis, Layer 3 → caller fetches from DB and calls set().
   */
  public async get<T>(key: string): Promise<T | null> {
    // Layer 1: LRU (in-process memory)
    const lruHit = this.lru.get(key);
    if (lruHit !== undefined) {
      return JSON.parse(lruHit) as T;
    }

    // Layer 2: Redis (distributed cache)
    try {
      const redisHit = await this.redis.get(key);
      if (redisHit !== null) {
        this.lru.set(key, redisHit);
        return JSON.parse(redisHit) as T;
      }
    } catch {
      // Redis unavailable — fall through to DB
    }

    return null;
  }

  /**
   * Populate both LRU and Redis after a DB fetch.
   */
  public async set<T>(key: string, value: T, ttlSeconds = this.ttlSeconds): Promise<void> {
    const serialized = JSON.stringify(value);
    this.lru.set(key, serialized, { ttl: ttlSeconds * 1000 });
    try {
      await this.redis.set(key, serialized, "EX", ttlSeconds);
    } catch {
      // Redis unavailable — LRU only
    }
  }

  /**
   * Invalidate specific keys in both layers.
   */
  public async invalidate(...keys: string[]): Promise<void> {
    for (const key of keys) {
      this.lru.delete(key);
    }
    try {
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } catch {
      // Redis unavailable
    }
  }

  /**
   * Invalidate all keys matching a glob pattern (e.g. "sub:list:*") in both layers.
   */
  public async invalidatePattern(pattern: string): Promise<void> {
    const patternRegex = new RegExp("^" + pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");

    for (const key of this.lru.keys()) {
      if (patternRegex.test(key)) {
        this.lru.delete(key);
      }
    }

    try {
      let cursor = "0";
      do {
        const [nextCursor, keys] = await this.redis.scan(cursor, "MATCH", pattern, "COUNT", "100");
        cursor = nextCursor;
        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } while (cursor !== "0");
    } catch {
      // Redis unavailable
    }
  }
}
