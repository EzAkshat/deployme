import type { ClientRateLimitInfo, Options, Store } from 'express-rate-limit';
import { redisConnection } from '../config/redis.js';
import { env } from '../config/env.js';

interface MemoryBucket {
  totalHits: number;
  resetAt: number;
}

const REDIS_RATE_LIMIT_SCRIPT = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
local pttl = redis.call('PTTL', KEYS[1])
return {current, pttl}
`;

/**
 * Distributed Redis-backed store for express-rate-limit that gracefully falls
 * back to per-process memory when Redis is unavailable or in test mode.
 */
export class ResilientRedisRateLimitStore implements Store {
  private windowMs = 60_000;
  private readonly memory = new Map<string, MemoryBucket>();
  readonly localKeys = false;

  constructor(readonly prefix: string) {}

  init(options: Options): void {
    this.windowMs = options.windowMs;
  }

  private incrementMemory(key: string): ClientRateLimitInfo {
    const now = Date.now();
    const existing = this.memory.get(key);

    if (!existing || existing.resetAt <= now) {
      const resetAt = now + this.windowMs;
      this.memory.set(key, { totalHits: 1, resetAt });
      return { totalHits: 1, resetTime: new Date(resetAt) };
    }

    existing.totalHits += 1;
    return { totalHits: existing.totalHits, resetTime: new Date(existing.resetAt) };
  }

  async increment(key: string): Promise<ClientRateLimitInfo> {
    if (env.NODE_ENV === 'test' || redisConnection.status !== 'ready') {
      return this.incrementMemory(key);
    }

    const redisKey = `rl:${this.prefix}:${key}`;
    try {
      const result = (await redisConnection.eval(
        REDIS_RATE_LIMIT_SCRIPT,
        1,
        redisKey,
        String(this.windowMs),
      )) as [number, number];

      const totalHits = Number(result?.[0] ?? 1);
      const pttl = Number(result?.[1] ?? this.windowMs);
      const resetTime = new Date(Date.now() + (pttl > 0 ? pttl : this.windowMs));
      return { totalHits, resetTime };
    } catch {
      return this.incrementMemory(key);
    }
  }

  async decrement(key: string): Promise<void> {
    if (env.NODE_ENV !== 'test' && redisConnection.status === 'ready') {
      await redisConnection.decr(`rl:${this.prefix}:${key}`).catch(() => {});
      return;
    }

    const existing = this.memory.get(key);
    if (existing && existing.totalHits > 0) {
      existing.totalHits -= 1;
    }
  }

  async resetKey(key: string): Promise<void> {
    this.memory.delete(key);
    if (env.NODE_ENV !== 'test' && redisConnection.status === 'ready') {
      await redisConnection.del(`rl:${this.prefix}:${key}`).catch(() => {});
    }
  }
}
