import { Redis } from 'ioredis';
import { env } from './env.js';
import { logger } from './logger.js';

export const redisConnection = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  retryStrategy: env.NODE_ENV === 'test' ? () => null : (times) => Math.min(times * 100, 3000),
  lazyConnect: env.NODE_ENV === 'test',
});

redisConnection.on('error', (error: Error) => {
  if (env.NODE_ENV !== 'test') {
    logger.error({ err: error }, 'Redis connection error');
  }
});
