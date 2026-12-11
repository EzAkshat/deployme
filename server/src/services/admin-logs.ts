import { env } from '../config/env.js';
import { redisConnection } from '../config/redis.js';

export interface AdminLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  source: 'api' | 'worker' | 'deployment' | 'audit' | 'system';
  message: string;
  details?: Record<string, unknown> | null;
}

const MAX_LOG_ENTRIES = 500;
const REDIS_LOG_KEY = 'deployme:admin_logs';
const logBuffer: AdminLogEntry[] = [];
let nextLogId = 1;

/**
 * Appends a log entry to both the local circular buffer and Redis circular list
 * for cross-process multi-worker admin monitoring.
 */
export function recordSystemLog({
  level,
  source,
  message,
  details = null,
}: {
  level: 'info' | 'warn' | 'error';
  source: 'api' | 'worker' | 'deployment' | 'audit' | 'system';
  message: string;
  details?: Record<string, unknown> | null;
}): void {
  const entry: AdminLogEntry = {
    id: `log_${Date.now()}_${nextLogId++}`,
    timestamp: new Date().toISOString(),
    level,
    source,
    message,
    details,
  };

  logBuffer.unshift(entry);

  if (logBuffer.length > MAX_LOG_ENTRIES) {
    logBuffer.length = MAX_LOG_ENTRIES;
  }

  // Cross-process sync via Redis (skip in test mode so unit/integration tests don't hold open sockets)
  if (env.NODE_ENV !== 'test') {
    try {
      const serialized = JSON.stringify(entry);
      redisConnection
        .multi()
        .lpush(REDIS_LOG_KEY, serialized)
        .ltrim(REDIS_LOG_KEY, 0, MAX_LOG_ENTRIES - 1)
        .exec()
        .catch(() => {
          // Tolerated: Logging must never crash workers or request handlers
        });
    } catch {
      // Tolerated
    }
  }
}

export interface GetAdminLogsOptions {
  limit?: number;
  level?: string;
  source?: string;
  search?: string;
}

/**
 * Returns filtered recent system logs across all API and background worker processes.
 */
export async function getAdminSystemLogs(options: GetAdminLogsOptions = {}): Promise<AdminLogEntry[]> {
  const limit = Math.min(Math.max(1, options.limit ?? 100), MAX_LOG_ENTRIES);
  let logs: AdminLogEntry[] = logBuffer;

  if (env.NODE_ENV !== 'test') {
    try {
      if (redisConnection.status === 'ready' || redisConnection.status === 'connect') {
        const rawEntries = await redisConnection.lrange(REDIS_LOG_KEY, 0, MAX_LOG_ENTRIES - 1);
        if (rawEntries && rawEntries.length > 0) {
          const parsed: AdminLogEntry[] = [];
          for (const item of rawEntries) {
            try {
              parsed.push(JSON.parse(item));
            } catch {
              // Skip invalid JSON
            }
          }
          if (parsed.length > 0) {
            logs = parsed;
          }
        }
      }
    } catch {
      // Fall back to memory buffer
    }
  }

  let filtered = logs;

  if (options.level && options.level !== 'all') {
    filtered = filtered.filter((log) => log.level === options.level);
  }

  if (options.source && options.source !== 'all') {
    filtered = filtered.filter((log) => log.source === options.source);
  }

  if (options.search && options.search.trim().length > 0) {
    const term = options.search.trim().toLowerCase();
    filtered = filtered.filter(
      (log) =>
        log.message.toLowerCase().includes(term) ||
        (log.details && JSON.stringify(log.details).toLowerCase().includes(term)),
    );
  }

  return filtered.slice(0, limit);
}

// Seed initial startup entry
recordSystemLog({
  level: 'info',
  source: 'system',
  message: 'Admin system log monitor initialized',
  details: { maxBufferSize: MAX_LOG_ENTRIES, nodeVersion: process.version },
});
