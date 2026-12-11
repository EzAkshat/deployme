import type { RequestHandler } from 'express';
import { env } from '../config/env.js';

const defaultOrigins = [
  'http://localhost:3001',
  'http://127.0.0.1:3001',
  'http://admin.localhost:3001',
];

const configuredOrigins = [env.FRONTEND_ORIGIN, env.ADMIN_ORIGIN]
  .filter((origin): origin is string => Boolean(origin))
  .map((origin) => new URL(origin).origin);

const allowedOrigins = new Set(
  configuredOrigins.length > 0 ? configuredOrigins : defaultOrigins,
);

if (env.NODE_ENV !== 'production') {
  defaultOrigins.forEach((origin) => allowedOrigins.add(origin));
}

export const requireTrustedOrigin: RequestHandler = (req, res, next) => {
  const origin = req.get('origin');

  if (!origin || !allowedOrigins.has(origin)) {
    res.status(403).json({
      error: {
        message: 'Request origin is not allowed.',
      },
    });
    return;
  }

  next();
};
