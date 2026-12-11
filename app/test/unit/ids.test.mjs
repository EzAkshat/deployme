import test from 'node:test';
import assert from 'node:assert/strict';

const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const PROJECT_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const SUBDOMAIN_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

test('ID pattern accepts alphanumeric and url-safe characters', () => {
  assert.equal(ID_PATTERN.test('cmwg9560a000ohwhynflp36vm'), true);
  assert.equal(PROJECT_ID_PATTERN.test('proj_123-abc'), true);
  assert.equal(ID_PATTERN.test(''), false);
  assert.equal(ID_PATTERN.test('bad id with spaces'), false);
  assert.equal(ID_PATTERN.test('bad$symbols!'), false);
});

test('Subdomain pattern strictly enforces RFC 1123 hostname rules', () => {
  assert.equal(SUBDOMAIN_PATTERN.test('my-app'), true);
  assert.equal(SUBDOMAIN_PATTERN.test('staging-2'), true);
  assert.equal(SUBDOMAIN_PATTERN.test('app'), true);
  assert.equal(SUBDOMAIN_PATTERN.test('-leading-hyphen'), false);
  assert.equal(SUBDOMAIN_PATTERN.test('trailing-hyphen-'), false);
  assert.equal(SUBDOMAIN_PATTERN.test('double--hyphen'), false);
  assert.equal(SUBDOMAIN_PATTERN.test('UpperCase'), false);
});
