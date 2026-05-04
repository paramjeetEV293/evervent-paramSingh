import Redis from "ioredis";
import { env } from "./env.js";

export const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 0,
  enableOfflineQueue: false
});

redis.on("error", (err: Error) => {
  console.error("[Redis] Connection error:", err.message);
});
