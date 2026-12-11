import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { describe, it } from 'node:test';
import {
  encryptProjectSecret,
  decryptProjectSecret,
  decryptLegacyProjectSecretForMigration,
  isEncryptedProjectSecret,
} from '../../../src/services/project-secret-encryption.js';
import {
  isAllowedProjectSecretName,
  normalizeRedactedSecretValues,
  redactSecretValues,
} from '../../../src/services/project-secret-policy.js';

describe('project secret encryption', () => {
  const projectId = 'proj_test_123';
  const secretName = 'DATABASE_PASSWORD';
  const secretValue = 'super_secret_value_1234$#@!';

  it('encrypts and successfully decrypts a secret', () => {
    const ciphertext = encryptProjectSecret(secretValue, projectId, secretName);

    assert.notEqual(ciphertext, secretValue);
    assert.equal(isEncryptedProjectSecret(ciphertext), true);

    const decrypted = decryptProjectSecret(ciphertext, projectId, secretName);
    assert.equal(decrypted, secretValue);
  });

  it('fails decryption if secret name AAD does not match', () => {
    const ciphertext = encryptProjectSecret(secretValue, projectId, secretName);

    assert.throws(
      () => decryptProjectSecret(ciphertext, projectId, 'OTHER_SECRET_NAME'),
      /Failed to decrypt secret/,
    );
  });

  it('fails decryption if projectId AAD does not match', () => {
    const ciphertext = encryptProjectSecret(secretValue, projectId, secretName);

    assert.throws(
      () => decryptProjectSecret(ciphertext, 'other_proj_456', secretName),
      /Failed to decrypt secret/,
    );
  });

  it('rejects unencrypted plaintext and malformed v1 envelopes in strict decryption', () => {
    assert.throws(
      () => decryptProjectSecret('unencrypted_api_key_xyz', projectId, secretName),
      /Invalid or unencrypted secret envelope/,
    );

    assert.throws(
      () => decryptProjectSecret('v1.bad.envelope.payload', projectId, secretName),
      /Invalid or unencrypted secret envelope/,
    );

    assert.throws(
      () => decryptProjectSecret('v1.00112233445566778899aabb.00112233445566778899aabbccddeeff.aa', projectId, secretName),
      /Failed to decrypt secret/,
    );
  });

  it('supports explicit legacy plaintext migration while rejecting malformed v1 envelopes', () => {
    const legacyPlaintext = 'unencrypted_api_key_xyz';
    const migrated = decryptLegacyProjectSecretForMigration(legacyPlaintext, projectId, secretName);
    assert.deepEqual(migrated, { value: legacyPlaintext, wasPlaintext: true });

    const ciphertext = encryptProjectSecret(secretValue, projectId, secretName);
    const encrypted = decryptLegacyProjectSecretForMigration(ciphertext, projectId, secretName);
    assert.deepEqual(encrypted, { value: secretValue, wasPlaintext: false });

    assert.throws(
      () => decryptLegacyProjectSecretForMigration('v1.corrupted.tag.hex', projectId, secretName),
      /Invalid or unencrypted secret envelope/,
    );
  });

  it('prefers PROJECT_SECRET_ENCRYPTION_KEY and decrypts records encrypted with fallback ENCRYPTION_KEY', () => {
    const primaryKey = randomBytes(32).toString('hex');
    const legacyKey = randomBytes(32).toString('hex');

    const child = spawnSync(
      process.execPath,
      [
        '--import',
        'tsx',
        '--input-type=module',
        '-e',
        `
          import assert from 'node:assert/strict';
          import { encryptProjectSecret, decryptProjectSecret } from './src/services/project-secret-encryption.ts';

          // Encrypt under primary PROJECT_SECRET_ENCRYPTION_KEY
          const c1 = encryptProjectSecret('alpha_secret', 'p1', 'API_KEY');
          assert.equal(decryptProjectSecret(c1, 'p1', 'API_KEY'), 'alpha_secret');
        `,
      ],
      {
        encoding: 'utf8',
        env: {
          ...process.env,
          NODE_ENV: 'test',
          PROJECT_SECRET_ENCRYPTION_KEY: primaryKey,
          ENCRYPTION_KEY: legacyKey,
        },
      },
    );

    assert.equal(child.status, 0, child.stderr);

    // Now verify an item encrypted ONLY with legacy ENCRYPTION_KEY can still be read when PROJECT_SECRET_ENCRYPTION_KEY is set
    const legacyEncrypt = spawnSync(
      process.execPath,
      [
        '--import',
        'tsx',
        '--input-type=module',
        '-e',
        `
          import { encryptProjectSecret } from './src/services/project-secret-encryption.ts';
          process.stdout.write(encryptProjectSecret('rotated_value', 'p1', 'DB_PASS'));
        `,
      ],
      {
        encoding: 'utf8',
        env: {
          ...process.env,
          NODE_ENV: 'test',
          PROJECT_SECRET_ENCRYPTION_KEY: '',
          ENCRYPTION_KEY: legacyKey,
        },
      },
    );
    // Note: empty string fails zod hex regex, so omit PROJECT_SECRET_ENCRYPTION_KEY cleanly
    assert.notEqual(legacyEncrypt.status, 0);

    const envWithoutPrimary: NodeJS.ProcessEnv = {
      ...process.env,
      NODE_ENV: 'test',
      ENCRYPTION_KEY: legacyKey,
    };
    delete envWithoutPrimary.PROJECT_SECRET_ENCRYPTION_KEY;

    const legacyCipherResult = spawnSync(
      process.execPath,
      [
        '--import',
        'tsx',
        '--input-type=module',
        '-e',
        `
          import { encryptProjectSecret } from './src/services/project-secret-encryption.ts';
          process.stdout.write(encryptProjectSecret('rotated_value', 'p1', 'DB_PASS'));
        `,
      ],
      { encoding: 'utf8', env: envWithoutPrimary },
    );

    assert.equal(legacyCipherResult.status, 0, legacyCipherResult.stderr);
    const legacyCipher = legacyCipherResult.stdout.trim();

    const readAfterRotation = spawnSync(
      process.execPath,
      [
        '--import',
        'tsx',
        '--input-type=module',
        '-e',
        `
          import assert from 'node:assert/strict';
          import { decryptProjectSecret } from './src/services/project-secret-encryption.ts';
          assert.equal(decryptProjectSecret(process.argv[1], 'p1', 'DB_PASS'), 'rotated_value');
        `,
        legacyCipher,
      ],
      {
        encoding: 'utf8',
        env: {
          ...process.env,
          NODE_ENV: 'test',
          PROJECT_SECRET_ENCRYPTION_KEY: primaryKey,
          ENCRYPTION_KEY: legacyKey,
        },
      },
    );

    assert.equal(readAfterRotation.status, 0, readAfterRotation.stderr);
  });

  it('requires encryption key outside test mode (no hardcoded fallback)', () => {
    const envProd: NodeJS.ProcessEnv = {
      ...process.env,
      NODE_ENV: 'development',
      OTP_SECRET: 'a'.repeat(32),
    };
    delete envProd.PROJECT_SECRET_ENCRYPTION_KEY;
    delete envProd.ENCRYPTION_KEY;

    const child = spawnSync(
      process.execPath,
      ['--import', 'tsx', '--input-type=module', '-e', 'import "./src/config/env.ts"'],
      { encoding: 'utf8', env: envProd },
    );

    assert.notEqual(child.status, 0);
    assert.match(child.stderr, /PROJECT_SECRET_ENCRYPTION_KEY or ENCRYPTION_KEY/);
  });

  it('handles empty strings gracefully', () => {
    assert.equal(encryptProjectSecret('', projectId, secretName), '');
    assert.equal(decryptProjectSecret('', projectId, secretName), '');
  });
});

describe('project secret policy and log redaction', () => {
  it('blocks reserved runtime environment variable names and allows normal secrets', () => {
    assert.equal(isAllowedProjectSecretName('DATABASE_URL'), true);
    assert.equal(isAllowedProjectSecretName('VITE_API_KEY'), true);
    assert.equal(isAllowedProjectSecretName('PATH'), false);
    assert.equal(isAllowedProjectSecretName('NODE_OPTIONS'), false);
    assert.equal(isAllowedProjectSecretName('LD_PRELOAD'), false);
    assert.equal(isAllowedProjectSecretName('npm_config_registry'), false);
    assert.equal(isAllowedProjectSecretName('PNPM_HOME'), false);
    assert.equal(isAllowedProjectSecretName('123_INVALID'), false);
  });

  it('redacts secret values longest-first from log strings', () => {
    const redacted = normalizeRedactedSecretValues(['abc', 'secret', 'secret_longer_token']);
    assert.deepEqual(redacted, ['secret_longer_token', 'secret']);

    const cleaned = redactSecretValues(
      'Connecting with secret_longer_token and secret and abc',
      redacted,
    );
    assert.equal(cleaned, 'Connecting with [REDACTED] and [REDACTED] and abc');
  });
});
