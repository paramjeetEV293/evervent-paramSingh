import { CacheManager } from "../cache/cache.manager.js";
import { env } from "./env.js";
import { redis } from "./redis.js";

export const cacheManager = new CacheManager(redis, env.CACHE_TTL_SECONDS, env.LRU_MAX_ENTRIES);
