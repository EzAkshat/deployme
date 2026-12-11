import type { Request, Response, NextFunction } from 'express';
import { recordSystemLog } from '../services/admin-logs.js';

const ANSI_RESET = '\x1b[0m';
const ANSI_GREEN = '\x1b[32m';
const ANSI_YELLOW = '\x1b[33m';
const ANSI_RED = '\x1b[31m';
const ANSI_CYAN = '\x1b[36m';
const ANSI_GRAY = '\x1b[90m';
const ANSI_BOLD = '\x1b[1m';

function getStatusColor(statusCode: number): string {
  if (statusCode >= 500) return ANSI_RED;
  if (statusCode >= 400) return ANSI_YELLOW;
  if (statusCode >= 300) return ANSI_CYAN;
  if (statusCode >= 200) return ANSI_GREEN;
  return ANSI_RESET;
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  // Skip high-frequency health probes or static assets if needed
  if (req.path === '/health' && req.method === 'GET') {
    next();
    return;
  }

  const startTime = performance.now();

  res.on('finish', () => {
    const elapsedMs = Math.round(performance.now() - startTime);
    const statusCode = res.statusCode;
    const color = getStatusColor(statusCode);
    const method = req.method;
    const path = req.originalUrl || req.url;

    // Terminal log
    const formatted = `${ANSI_BOLD}[api]${ANSI_RESET} ${ANSI_GRAY}${method}${ANSI_RESET} ${path} ${color}${statusCode}${ANSI_RESET} ${ANSI_GRAY}in ${elapsedMs}ms${ANSI_RESET}`;
    console.log(formatted);

    // Record into admin system logs
    const level = statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warn' : 'info';
    // Capture errors and mutations in admin log buffer
    const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    const isError = statusCode >= 400;
    const isAdminRoute = path.startsWith('/admin');

    if (isError || isMutation || isAdminRoute || elapsedMs > 500) {
      recordSystemLog({
        level,
        source: 'api',
        message: `${method} ${path} → ${statusCode} (${elapsedMs}ms)`,
        details: {
          method,
          path,
          statusCode,
          durationMs: elapsedMs,
          ip: req.ip,
          userAgent: req.headers['user-agent']?.slice(0, 100),
        },
      });
    }
  });

  next();
}
