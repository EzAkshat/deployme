import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import app from '../../../src/app.js';
import request from 'supertest';
import { env } from '../../../src/config/env.js';

describe('OAuth login endpoints', () => {
  const origin = env.FRONTEND_ORIGIN || 'http://localhost:3001';

  it('rejects an invalid provider on /auth/oauth/start', async () => {
    const res = await request(app)
      .post('/auth/oauth/start')
      .set('Origin', origin)
      .send({ provider: 'invalid_provider' });

    assert.equal(res.status, 400);
    assert.match(res.body.error.message, /invalid oauth provider/i);
  });

  it('generates an authorization url and state for github', async () => {
    const res = await request(app)
      .post('/auth/oauth/start')
      .set('Origin', origin)
      .send({ provider: 'github', host: 'app' });

    // If client id is configured, expect 200, else 503
    if (res.status === 200) {
      assert.ok(res.body.authorizationUrl);
      assert.ok(res.body.state);
      assert.match(res.body.authorizationUrl, /github\.com\/login\/oauth\/authorize/);
    } else {
      assert.equal(res.status, 503);
    }
  });

  it('generates an authorization url and state for google', async () => {
    const res = await request(app)
      .post('/auth/oauth/start')
      .set('Origin', origin)
      .send({ provider: 'google', host: 'app' });

    if (res.status === 200) {
      assert.ok(res.body.authorizationUrl);
      assert.ok(res.body.state);
      assert.match(res.body.authorizationUrl, /accounts\.google\.com\/o\/oauth2/);
    } else {
      assert.equal(res.status, 503);
    }
  });

  it('rejects an invalid callback on /auth/oauth/callback', async () => {
    const res = await request(app)
      .post('/auth/oauth/callback')
      .set('Origin', origin)
      .send({ provider: 'github', code: 'test_code', state: 'invalid_state' });

    assert.ok([400, 500, 502].includes(res.status));
  });
});
