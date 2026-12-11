import { projectActivityRouter } from './routes/project-activity.js';
import express from 'express';
import { prisma } from './config/database.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { getDatabaseReadiness, getRedisReadiness } from './services/readiness.js';
import { authRouter } from './routes/auth.js';
import cors from 'cors';
import { env } from './config/env.js';
import { teamsRouter } from './routes/teams.js';
import { adminRouter } from './routes/admin.js';
import { projectsRouter } from './routes/projects.js';
import { githubWebhooksRouter } from './routes/github-webhooks.js';
import { githubIntegrationRouter } from './routes/github-integration.js';
import { uploadsRouter } from './routes/uploads.js';
import { getWorkerPresence, WORKER_PRESENCE_TTL_MS } from './services/worker-presence.js';
import { requestLogger } from './middleware/request-logger.js';
import { serveStaticDeliveryAsset } from './services/edge-delivery.js';

const app = express();

app.disable('x-powered-by');

if (env.TRUST_LOCAL_PROXY) {
  app.set('trust proxy', 'loopback');
}

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      const defaultOrigins = [
        'http://localhost:3001',
        'http://127.0.0.1:3001',
        'http://admin.localhost:3001',
      ];
      const configuredOrigins = [env.FRONTEND_ORIGIN, env.ADMIN_ORIGIN]
        .filter((value): value is string => Boolean(value))
        .map((value) => new URL(value).origin);

      const allowedOrigins = configuredOrigins.length > 0 ? [...configuredOrigins] : [...defaultOrigins];
      if (env.NODE_ENV !== 'production') {
        defaultOrigins.forEach((o) => {
          if (!allowedOrigins.includes(o)) {
            allowedOrigins.push(o);
          }
        });
      }

      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, origin || false);
        return;
      }

      callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Idempotency-Key',
      'Authorization',
      'X-Requested-With',
      'Accept',
    ],
  }),
);

app.use('/webhooks/github', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(requestLogger);

// Edge static site delivery based on subdomain
const deployDomainSuffix = `.${env.DEPLOY_DOMAIN}`;

app.use(async (req, res, next) => {
  const host = req.headers.host?.toLowerCase().split(':')[0];
  if (!host) {
    next();
    return;
  }

  let subdomain: string | undefined;
  if (host.endsWith(deployDomainSuffix)) {
    const candidate = host.slice(0, -deployDomainSuffix.length);
    if (/^[a-z0-9-]+$/.test(candidate)) {
      subdomain = candidate;
    }
  } else {
    const localMatch = host.match(/^([a-z0-9-]+)\.localhost$/);
    if (localMatch) {
      subdomain = localMatch[1];
    }
  }

  if (
    subdomain &&
    subdomain !== 'api' &&
    subdomain !== 'admin' &&
    subdomain !== 'app' &&
    subdomain !== 'www'
  ) {
    try {
      await serveStaticDeliveryAsset(req, res, subdomain, req.path);
    } catch (err) {
      next(err);
    }
    return;
  }

  next();
});

// Direct preview path for local testing without DNS configuration
app.use('/sites/:subdomain', async (req, res, next) => {
  const subdomain = req.params.subdomain as string;
  const targetPath = req.url;
  try {
    await serveStaticDeliveryAsset(req, res, subdomain, targetPath);
  } catch (err) {
    next(err);
  }
});
app.use('/auth', authRouter);
app.use('/teams', teamsRouter);
app.use('/admin', adminRouter);
app.use('/projects', projectActivityRouter);
app.use('/projects', projectsRouter);
app.use('/uploads', uploadsRouter);
app.use('/projects/uploads', uploadsRouter);
app.use('/webhooks/github', githubWebhooksRouter);
app.use('/integrations/github', githubIntegrationRouter);

app.get('/', (_req, res) => {
  res.status(200).send('Hello World!');
});

app.get('/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  res.status(200).json({
    status: 'ok',
  });
});

app.get('/ready', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const databaseReady = await getDatabaseReadiness();

  res.status(databaseReady ? 200 : 503).json({
    status: databaseReady ? 'ready' : 'not_ready',
    database: databaseReady ? 'connected' : 'unavailable',
  });
});

app.get('/ready/deployments', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const [databaseReady, redisReady, presence] = await Promise.all([
    getDatabaseReadiness(),
    getRedisReadiness(),
    getWorkerPresence(),
  ]);

  const deploymentPresent = presence !== null && presence.deployment > 0;

  const outboxPresent = presence !== null && presence.outbox > 0;

  const ready = databaseReady && redisReady && deploymentPresent && outboxPresent;

  res.status(ready ? 200 : 503).json({
    status: ready ? 'ready' : 'not_ready',
    database: databaseReady ? 'connected' : 'unavailable',
    redis: redisReady ? 'connected' : 'unavailable',
    scope: 'dependency_connectivity_and_worker_presence',
    heartbeatTtlSeconds: WORKER_PRESENCE_TTL_MS / 1_000,
    workers: {
      deployment: {
        status: presence === null ? 'unknown' : deploymentPresent ? 'present' : 'absent',
        count: presence?.deployment ?? null,
      },
      outbox: {
        status: presence === null ? 'unknown' : outboxPresent ? 'present' : 'absent',
        count: presence?.outbox ?? null,
      },
    },
  });
});

// Keep this AFTER all routes.
app.use(notFoundHandler);

// Keep this AFTER the 404 handler.
app.use(errorHandler);

export default app;
