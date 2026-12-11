import assert from 'node:assert/strict';
import { PassThrough, Readable } from 'node:stream';
import { describe, it } from 'node:test';
import type { Request, Response } from 'express';
import {
  serveStaticDeliveryAsset,
  type EdgeDeliveryObject,
} from '../../../src/services/edge-delivery.js';
import type { StoredDeliveryRoute } from '../../../src/services/delivery-route-storage.js';

function createMockResponse() {
  const headers = new Map<string, string | number>();
  const chunks: Buffer[] = [];
  let statusCode = 200;
  let bodyText = '';

  class MockResponseStream extends PassThrough {
    headersSent = false;

    status(code: number) {
      statusCode = code;
      return this;
    }

    setHeader(name: string, value: string | number) {
      headers.set(name.toLowerCase(), value);
      return this;
    }

    send(data: string) {
      this.headersSent = true;
      bodyText = data;
      this.end();
      return this;
    }
  }

  const resStream = new MockResponseStream();
  resStream.on('data', (chunk: Buffer) => {
    chunks.push(Buffer.from(chunk));
  });
  resStream.once('finish', () => {
    resStream.headersSent = true;
  });

  return {
    res: resStream as unknown as Response,
    get statusCode() {
      return statusCode;
    },
    get headers() {
      return headers;
    },
    get text() {
      return bodyText || Buffer.concat(chunks).toString('utf8');
    },
    waitForFinish: () =>
      new Promise<void>((resolve) => {
        if (resStream.writableFinished) {
          resolve();
          return;
        }
        resStream.once('finish', () => resolve());
      }),
  };
}

function activeRoute(spaFallback = false): StoredDeliveryRoute {
  return {
    etag: '"route-etag-1"',
    record: {
      version: 1,
      projectId: 'proj_1',
      deploymentId: 'dep_1',
      deploymentCreatedAt: '2026-01-01T00:00:00.000Z',
      artifactPrefix: 'projects/proj_1/deployments/dep_1/',
      spaFallback,
    },
  };
}

describe('edge delivery service', () => {
  it('returns 400 for invalid subdomains', async () => {
    const mock = createMockResponse();
    await serveStaticDeliveryAsset({ method: 'GET' } as Request, mock.res, 'INVALID_SUBDOMAIN!@#', '/');
    assert.equal(mock.statusCode, 400);
    assert.match(mock.text, /Invalid delivery subdomain/);
  });

  it('returns 405 for non-GET/HEAD requests', async () => {
    const mock = createMockResponse();
    await serveStaticDeliveryAsset({ method: 'POST' } as Request, mock.res, 'demo-app', '/');
    assert.equal(mock.statusCode, 405);
    assert.equal(mock.headers.get('allow'), 'GET, HEAD');
  });

  it('returns 404 when no delivery route exists', async () => {
    const mock = createMockResponse();
    await serveStaticDeliveryAsset(
      { method: 'GET' } as Request,
      mock.res,
      'demo-app',
      '/',
      { readRoute: async () => null },
    );
    assert.equal(mock.statusCode, 404);
    assert.match(mock.text, /Site Not Found/);
  });

  it('returns 410 when delivery route is disabled', async () => {
    const mock = createMockResponse();
    await serveStaticDeliveryAsset(
      { method: 'GET' } as Request,
      mock.res,
      'demo-app',
      '/',
      {
        readRoute: async () => ({
          etag: '"disabled-etag"',
          record: {
            version: 1,
            projectId: 'proj_1',
            disabled: true,
          },
        }),
      },
    );
    assert.equal(mock.statusCode, 410);
    assert.match(mock.text, /Project Archived/);
  });

  it('rejects path traversal and unsafe characters with 400', async () => {
    for (const badPath of ['/../secret.txt', '/sub/../../etc/passwd', '/foo\\bar', '/%00index.html']) {
      const mock = createMockResponse();
      await serveStaticDeliveryAsset(
        { method: 'GET' } as Request,
        mock.res,
        'demo-app',
        badPath,
        {
          readRoute: async () => activeRoute(),
          fetchObject: async () => {
            throw new Error('Should not fetch for traversal path');
          },
        },
      );
      assert.equal(mock.statusCode, 400);
      assert.match(mock.text, /Invalid request path/);
    }
  });

  it('resolves clean .html paths and sets no-cache headers for HTML', async () => {
    const mock = createMockResponse();
    await serveStaticDeliveryAsset(
      { method: 'GET' } as Request,
      mock.res,
      'demo-app',
      '/about',
      {
        readRoute: async () => activeRoute(false),
        fetchObject: async (key): Promise<EdgeDeliveryObject | null> => {
          if (key === 'projects/proj_1/deployments/dep_1/about.html') {
            return {
              Body: Readable.from(['<h1>About</h1>']),
              ContentLength: 14,
              ETag: '"abc"',
            };
          }
          return null;
        },
      },
    );

    await mock.waitForFinish();
    assert.equal(mock.statusCode, 200);
    assert.match(String(mock.headers.get('content-type')), /text\/html/);
    assert.equal(mock.headers.get('cache-control'), 'public, max-age=0, must-revalidate');
    assert.equal(mock.text, '<h1>About</h1>');
  });

  it('serves SPA fallback index.html when enabled and custom 404.html when disabled', async () => {
    const spaMock = createMockResponse();
    await serveStaticDeliveryAsset(
      { method: 'GET' } as Request,
      spaMock.res,
      'demo-app',
      '/dashboard/settings',
      {
        readRoute: async () => activeRoute(true),
        fetchObject: async (key) =>
          key.endsWith('/index.html')
            ? { Body: Readable.from(['<div id="root"></div>']), ContentLength: 21 }
            : null,
      },
    );
    await spaMock.waitForFinish();
    assert.equal(spaMock.statusCode, 200);
    assert.equal(spaMock.text, '<div id="root"></div>');

    const notFoundMock = createMockResponse();
    await serveStaticDeliveryAsset(
      { method: 'GET' } as Request,
      notFoundMock.res,
      'demo-app',
      '/missing',
      {
        readRoute: async () => activeRoute(false),
        fetchObject: async (key) =>
          key.endsWith('/404.html')
            ? { Body: Readable.from(['<h1>Custom 404</h1>']), ContentLength: 19 }
            : null,
      },
    );
    await notFoundMock.waitForFinish();
    assert.equal(notFoundMock.statusCode, 404);
    assert.equal(notFoundMock.text, '<h1>Custom 404</h1>');
  });

  it('supports HEAD without streaming body and destroys stream on response close', async () => {
    let headDestroyed = false;
    const headStream = Readable.from(['hello world']);
    const origDestroy = headStream.destroy.bind(headStream);
    headStream.destroy = ((...args: Parameters<typeof origDestroy>) => {
      headDestroyed = true;
      return origDestroy(...args);
    }) as typeof headStream.destroy;

    const headMock = createMockResponse();
    await serveStaticDeliveryAsset(
      { method: 'HEAD' } as Request,
      headMock.res,
      'demo-app',
      '/app.js',
      {
        readRoute: async () => activeRoute(),
        fetchObject: async () => ({
          Body: headStream,
          ContentLength: 11,
        }),
      },
    );

    assert.equal(headMock.statusCode, 200);
    assert.equal(headMock.headers.get('content-length'), 11);
    assert.equal(headDestroyed, true);
    assert.equal(headMock.text, '');

    let closedDestroyed = false;
    const slowStream = new Readable({ read() {} });
    const slowOrigDestroy = slowStream.destroy.bind(slowStream);
    slowStream.destroy = ((...args: Parameters<typeof slowOrigDestroy>) => {
      closedDestroyed = true;
      return slowOrigDestroy(...args);
    }) as typeof slowStream.destroy;

    const closeMock = createMockResponse();
    await serveStaticDeliveryAsset(
      { method: 'GET' } as Request,
      closeMock.res,
      'demo-app',
      '/bundle.js',
      {
        readRoute: async () => activeRoute(),
        fetchObject: async () => ({ Body: slowStream }),
      },
    );
    closeMock.res.emit('close');
    assert.equal(closedDestroyed, true);
  });
});
