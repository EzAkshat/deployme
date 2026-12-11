import { GetObjectCommand, S3ServiceException } from '@aws-sdk/client-s3';
import type { Readable } from 'node:stream';
import type { Request, Response } from 'express';
import mime from 'mime-types';
import { posix } from 'node:path';

import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { r2, r2BucketName } from '../config/r2.js';
import {
  readDeliveryRoute,
  isDisabledDeliveryRoute,
  type ActiveDeliveryRouteRecord,
  type StoredDeliveryRoute,
} from './delivery-route-storage.js';
import { normalizeProjectSubdomain } from './project-subdomain.js';

export interface EdgeDeliveryObject {
  Body?: unknown;
  ContentLength?: number;
  ETag?: string;
}

export interface EdgeDeliveryDeps {
  readRoute?: (subdomain: string) => Promise<StoredDeliveryRoute | null>;
  fetchObject?: (objectKey: string) => Promise<EdgeDeliveryObject | null>;
}

function sanitizePath(requestPath: string): string {
  if (!requestPath || requestPath === '/') {
    return 'index.html';
  }

  // Strip query strings and decode URL components safely
  const clean = decodeURIComponent(requestPath.split('?')[0]!.split('#')[0]!);

  if (clean.includes('\0') || clean.includes('\\')) {
    throw new Error('Unsafe path');
  }

  const rawSegments = clean.split('/');
  if (rawSegments.some((segment) => segment === '..' || segment === '.')) {
    throw new Error('Path traversal rejected');
  }

  const normalized = posix.normalize(clean);

  if (normalized === '..' || normalized.startsWith('../') || normalized === '.') {
    throw new Error('Path traversal rejected');
  }

  const withoutLeadingSlash = normalized.replace(/^\/+/, '');

  if (withoutLeadingSlash.endsWith('/') || withoutLeadingSlash === '') {
    return `${withoutLeadingSlash}index.html`;
  }

  return withoutLeadingSlash;
}

async function fetchFromR2(objectKey: string): Promise<EdgeDeliveryObject | null> {
  try {
    const command = new GetObjectCommand({
      Bucket: r2BucketName,
      Key: objectKey,
    });

    const response = await r2.send(command, {
      abortSignal: AbortSignal.timeout(15_000),
    });

    return response;
  } catch (error) {
    if (error instanceof S3ServiceException && error.name === 'NoSuchKey') {
      return null;
    }
    throw error;
  }
}

function destroyStreamQuietly(stream: unknown): void {
  if (
    stream &&
    typeof stream === 'object' &&
    'destroy' in stream &&
    typeof (stream as Readable).destroy === 'function'
  ) {
    (stream as Readable).destroy();
  }
}

function sendObjectBody(res: Response, body: unknown, method: string): void {
  if (method === 'HEAD') {
    destroyStreamQuietly(body);
    res.end();
    return;
  }

  if (!body || typeof (body as NodeJS.ReadableStream).pipe !== 'function') {
    res.end();
    return;
  }

  const stream = body as NodeJS.ReadableStream;

  if (typeof res.once === 'function') {
    res.once('close', () => {
      if (!res.writableEnded) {
        destroyStreamQuietly(stream);
      }
    });
  }

  if (typeof stream.once === 'function') {
    stream.once('error', (err) => {
      logger.error({ err }, 'Error streaming static asset from object storage');
      destroyStreamQuietly(stream);
      if (!res.headersSent) {
        res.status(502).send('Failed to read static asset');
      } else if (typeof res.end === 'function') {
        res.end();
      }
    });
  }

  stream.pipe(res);
}

export async function serveStaticDeliveryAsset(
  req: Request,
  res: Response,
  subdomain: string,
  rawPath: string,
  deps: EdgeDeliveryDeps = {},
): Promise<void> {
  const normalizedSubdomain = normalizeProjectSubdomain(subdomain);

  if (!normalizedSubdomain) {
    res.status(400).send('Invalid delivery subdomain.');
    return;
  }

  const method = (req.method ?? 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.status(405).send('Method Not Allowed');
    return;
  }

  const readRouteFn = deps.readRoute ?? readDeliveryRoute;
  const fetchObjectFn = deps.fetchObject ?? fetchFromR2;

  const storedRoute = await readRouteFn(normalizedSubdomain);

  if (!storedRoute) {
    res.status(404).send(`
      <!DOCTYPE html>
      <html>
        <head><title>Site Not Found - DeployMe</title><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
        <body style="font-family: system-ui, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #090a0f; color: #f4f5f8;">
          <div style="text-align: center; max-width: 480px; padding: 24px;">
            <h1 style="font-size: 24px; margin-bottom: 8px;">Site Not Found</h1>
            <p style="color: #9ca3b5; font-size: 14px; line-height: 1.5;">There is no active deployment associated with <strong>${normalizedSubdomain}.${env.DEPLOY_DOMAIN}</strong>.</p>
          </div>
        </body>
      </html>
    `);
    return;
  }

  if (isDisabledDeliveryRoute(storedRoute.record)) {
    res.status(410).send(`
      <!DOCTYPE html>
      <html>
        <head><title>Site Archived - DeployMe</title><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
        <body style="font-family: system-ui, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #090a0f; color: #f4f5f8;">
          <div style="text-align: center; max-width: 480px; padding: 24px;">
            <h1 style="font-size: 24px; margin-bottom: 8px;">Project Archived</h1>
            <p style="color: #9ca3b5; font-size: 14px; line-height: 1.5;">Public delivery for <strong>${normalizedSubdomain}.${env.DEPLOY_DOMAIN}</strong> has been disabled.</p>
          </div>
        </body>
      </html>
    `);
    return;
  }

  const route = storedRoute.record as ActiveDeliveryRouteRecord;
  const prefix = route.artifactPrefix;

  let candidatePath: string;
  try {
    candidatePath = sanitizePath(rawPath);
  } catch {
    res.status(400).send('Invalid request path.');
    return;
  }

  // Attempt direct file match
  let targetKey = `${prefix}${candidatePath}`;
  let objectResponse = await fetchObjectFn(targetKey);

  // If not found and path has no extension, try candidatePath + '.html'
  if (!objectResponse && !posix.extname(candidatePath)) {
    const htmlKey = `${prefix}${candidatePath}.html`;
    const htmlResponse = await fetchObjectFn(htmlKey);
    if (htmlResponse) {
      objectResponse = htmlResponse;
      candidatePath = `${candidatePath}.html`;
    }
  }

  // If still not found and spaFallback is enabled, serve index.html
  if (!objectResponse && route.spaFallback) {
    const spaIndexKey = `${prefix}index.html`;
    const spaResponse = await fetchObjectFn(spaIndexKey);
    if (spaResponse) {
      objectResponse = spaResponse;
      candidatePath = 'index.html';
    }
  }

  // If still not found, try custom 404.html
  if (!objectResponse) {
    const notFoundKey = `${prefix}404.html`;
    const notFoundResponse = await fetchObjectFn(notFoundKey);
    if (notFoundResponse) {
      res.status(404);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (notFoundResponse.ContentLength !== undefined) {
        res.setHeader('Content-Length', notFoundResponse.ContentLength);
      }
      sendObjectBody(res, notFoundResponse.Body, method);
      return;
    }

    res.status(404).send('404 Not Found');
    return;
  }

  // Set appropriate headers
  const contentType = mime.lookup(candidatePath) || 'application/octet-stream';
  res.setHeader('Content-Type', contentType);
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (objectResponse.ContentLength !== undefined) {
    res.setHeader('Content-Length', objectResponse.ContentLength);
  }

  if (objectResponse.ETag) {
    res.setHeader('ETag', objectResponse.ETag);
  }

  // Cache static hashed assets longer; html files shorter
  if (candidatePath.endsWith('.html')) {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
  }

  sendObjectBody(res, objectResponse.Body, method);
}
