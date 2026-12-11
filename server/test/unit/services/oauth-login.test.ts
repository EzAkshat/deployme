import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  exchangeGitHubCode,
  exchangeGoogleCode,
  OAuthError,
  type FetchLike,
} from '../../../src/services/oauth-login.js';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const GOOGLE_CREDS = { clientId: 'google-client-id', clientSecret: 'google-client-secret' };
const GITHUB_CREDS = { clientId: 'gh-client-id', clientSecret: 'gh-client-secret' };

describe('OAuth email verification', () => {
  it('Google: accepts verified email', async () => {
    const fakeFetch: FetchLike = async (url) => {
      const target = String(url);
      if (target.includes('oauth2.googleapis.com/token')) {
        return jsonResponse({ access_token: 'g_access' });
      }
      if (target.includes('googleapis.com/oauth2/v3/userinfo')) {
        return jsonResponse({
          sub: 'google-sub-1',
          name: 'Verified User',
          email: 'verified@example.com',
          email_verified: true,
        });
      }
      throw new Error(`Unexpected URL: ${target}`);
    };

    const profile = await exchangeGoogleCode(
      'code-1',
      'http://localhost:3001/cb',
      fakeFetch,
      GOOGLE_CREDS,
    );
    assert.equal(profile.email, 'verified@example.com');
    assert.equal(profile.emailVerified, true);
  });

  it('Google: rejects unverified email', async () => {
    const fakeFetch: FetchLike = async (url) => {
      const target = String(url);
      if (target.includes('oauth2.googleapis.com/token')) {
        return jsonResponse({ access_token: 'g_access' });
      }
      if (target.includes('googleapis.com/oauth2/v3/userinfo')) {
        return jsonResponse({
          sub: 'google-sub-2',
          name: 'Unverified User',
          email: 'victim@example.com',
          email_verified: false,
        });
      }
      throw new Error(`Unexpected URL: ${target}`);
    };

    await assert.rejects(
      () => exchangeGoogleCode('code-2', 'http://localhost:3001/cb', fakeFetch, GOOGLE_CREDS),
      (err: unknown) =>
        err instanceof OAuthError && err.status === 403 && err.code === 'UNVERIFIED_OAUTH_EMAIL',
    );
  });

  it('Google: rejects missing email', async () => {
    const fakeFetch: FetchLike = async (url) => {
      const target = String(url);
      if (target.includes('oauth2.googleapis.com/token')) {
        return jsonResponse({ access_token: 'g_access' });
      }
      if (target.includes('googleapis.com/oauth2/v3/userinfo')) {
        return jsonResponse({ sub: 'google-sub-3', email_verified: true });
      }
      throw new Error(`Unexpected URL: ${target}`);
    };

    await assert.rejects(
      () => exchangeGoogleCode('code-3', 'http://localhost:3001/cb', fakeFetch, GOOGLE_CREDS),
      (err: unknown) => err instanceof OAuthError && err.status === 400,
    );
  });

  it('GitHub: selects primary verified email and ignores unverified primary/profile emails', async () => {
    const fakeFetch: FetchLike = async (url) => {
      const target = String(url);
      if (target.includes('github.com/login/oauth/access_token')) {
        return jsonResponse({ access_token: 'gh_access' });
      }
      if (target === 'https://api.github.com/user') {
        return jsonResponse({
          id: 42,
          login: 'octocat',
          name: 'Octo',
          email: 'unverified-public@example.com',
        });
      }
      if (target === 'https://api.github.com/user/emails') {
        return jsonResponse([
          { email: 'unverified-public@example.com', primary: false, verified: false },
          { email: 'verified-primary@example.com', primary: true, verified: true },
        ]);
      }
      throw new Error(`Unexpected URL: ${target}`);
    };

    const profile = await exchangeGitHubCode(
      'code-gh-1',
      'http://localhost:3001/cb',
      fakeFetch,
      GITHUB_CREDS,
    );
    assert.equal(profile.email, 'verified-primary@example.com');
    assert.equal(profile.emailVerified, true);
  });

  it('GitHub: rejects when all emails are unverified (never falls back to unverified email)', async () => {
    const fakeFetch: FetchLike = async (url) => {
      const target = String(url);
      if (target.includes('github.com/login/oauth/access_token')) {
        return jsonResponse({ access_token: 'gh_access' });
      }
      if (target === 'https://api.github.com/user') {
        return jsonResponse({
          id: 43,
          login: 'attacker',
          email: 'victim@example.com',
        });
      }
      if (target === 'https://api.github.com/user/emails') {
        return jsonResponse([
          { email: 'victim@example.com', primary: true, verified: false },
        ]);
      }
      throw new Error(`Unexpected URL: ${target}`);
    };

    await assert.rejects(
      () => exchangeGitHubCode('code-gh-2', 'http://localhost:3001/cb', fakeFetch, GITHUB_CREDS),
      (err: unknown) =>
        err instanceof OAuthError && err.status === 403 && err.code === 'UNVERIFIED_OAUTH_EMAIL',
    );
  });

  it('GitHub: rejects when /user/emails endpoint is unavailable', async () => {
    const fakeFetch: FetchLike = async (url) => {
      const target = String(url);
      if (target.includes('github.com/login/oauth/access_token')) {
        return jsonResponse({ access_token: 'gh_access' });
      }
      if (target === 'https://api.github.com/user') {
        return jsonResponse({
          id: 44,
          login: 'user44',
          email: 'user44@example.com',
        });
      }
      if (target === 'https://api.github.com/user/emails') {
        return jsonResponse({ message: 'Forbidden' }, 403);
      }
      throw new Error(`Unexpected URL: ${target}`);
    };

    await assert.rejects(
      () => exchangeGitHubCode('code-gh-3', 'http://localhost:3001/cb', fakeFetch, GITHUB_CREDS),
      (err: unknown) => err instanceof OAuthError && err.status === 502,
    );
  });
});
