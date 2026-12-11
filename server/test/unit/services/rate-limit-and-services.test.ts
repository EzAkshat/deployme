import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ResilientRedisRateLimitStore } from '../../../src/middleware/rate-limit-store.js';
import { ProjectSecretServiceError } from '../../../src/services/project-secrets.js';
import { UserProfileError } from '../../../src/services/user-profile.js';
import { GitHubConnectionError } from '../../../src/services/github-connection.js';
import { normalizeProjectSubdomain } from '../../../src/services/project-subdomain.js';

describe('ResilientRedisRateLimitStore memory fallback', () => {
  it('tracks increments, decrements, and resets keys in test fallback mode', async () => {
    const store = new ResilientRedisRateLimitStore('unit-test');
    store.init({ windowMs: 60_000 } as Parameters<typeof store.init>[0]);

    const first = await store.increment('user:1');
    const second = await store.increment('user:1');
    assert.equal(first.totalHits, 1);
    assert.equal(second.totalHits, 2);

    await store.decrement('user:1');
    const afterDecr = await store.increment('user:1');
    assert.equal(afterDecr.totalHits, 2);

    await store.resetKey('user:1');
    const afterReset = await store.increment('user:1');
    assert.equal(afterReset.totalHits, 1);
  });
});

describe('extracted service errors and subdomain normalization', () => {
  it('preserves HTTP status codes on service error classes', () => {
    const secretErr = new ProjectSecretServiceError(422, 'Corrupt secret');
    assert.equal(secretErr.status, 422);
    assert.equal(secretErr.name, 'ProjectSecretServiceError');

    const profileErr = new UserProfileError(409, 'Username taken');
    assert.equal(profileErr.status, 409);
    assert.equal(profileErr.name, 'UserProfileError');

    const ghErr = new GitHubConnectionError(409, 'Conflict');
    assert.equal(ghErr.status, 409);
    assert.equal(ghErr.name, 'GitHubConnectionError');
  });

  it('rejects reserved platform subdomains and accepts valid slugs', () => {
    assert.equal(normalizeProjectSubdomain('admin'), null);
    assert.equal(normalizeProjectSubdomain('api'), null);
    assert.equal(normalizeProjectSubdomain('www'), null);
    assert.equal(normalizeProjectSubdomain('my-site-01'), 'my-site-01');
  });
});
