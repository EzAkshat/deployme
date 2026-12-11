import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { env } from '../config/env.js';

const HEX_64_PATTERN = /^[a-fA-F0-9]{64}$/;
const ENVELOPE_PATTERN = /^v1\.([a-f0-9]{24})\.([a-f0-9]{32})\.((?:[a-f0-9]{2})+)$/;

let ephemeralTestKey: Buffer | undefined;

function parseHexKey(hex: string | undefined): Buffer | null {
  if (!hex || !HEX_64_PATTERN.test(hex)) {
    return null;
  }
  return Buffer.from(hex, 'hex');
}

function getPrimaryEncryptionKey(): Buffer {
  const configured =
    parseHexKey(env.PROJECT_SECRET_ENCRYPTION_KEY) ?? parseHexKey(env.ENCRYPTION_KEY);

  if (configured) {
    return configured;
  }

  if (env.NODE_ENV === 'test') {
    ephemeralTestKey ??= randomBytes(32);
    return ephemeralTestKey;
  }

  throw new Error(
    'PROJECT_SECRET_ENCRYPTION_KEY or ENCRYPTION_KEY (64 hex characters) is required for project secret encryption.',
  );
}

function getDecryptionCandidateKeys(): Buffer[] {
  const candidates: Buffer[] = [];
  const seen = new Set<string>();

  const add = (key: Buffer | null) => {
    if (!key) return;
    const hex = key.toString('hex');
    if (!seen.has(hex)) {
      seen.add(hex);
      candidates.push(key);
    }
  };

  add(parseHexKey(env.PROJECT_SECRET_ENCRYPTION_KEY));
  add(parseHexKey(env.ENCRYPTION_KEY));
  add(parseHexKey(env.GITHUB_TOKEN_ENCRYPTION_KEY));

  if (candidates.length === 0 && env.NODE_ENV === 'test') {
    add(getPrimaryEncryptionKey());
  }

  if (candidates.length === 0) {
    throw new Error(
      'PROJECT_SECRET_ENCRYPTION_KEY or ENCRYPTION_KEY (64 hex characters) is required to decrypt project secrets.',
    );
  }

  return candidates;
}

function getSecretContext(projectId: string, secretName: string): Buffer {
  return Buffer.from(`deployme:secret:v1:${projectId}:${secretName}`, 'utf8');
}

export function isEncryptedProjectSecret(value: string): boolean {
  return ENVELOPE_PATTERN.test(value);
}

export function encryptProjectSecret(value: string, projectId: string, secretName: string): string {
  if (!value) return '';

  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', getPrimaryEncryptionKey(), iv, {
    authTagLength: 16,
  });
  cipher.setAAD(getSecretContext(projectId, secretName));

  const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return ['v1', iv.toString('hex'), tag.toString('hex'), ciphertext.toString('hex')].join('.');
}

function decryptWithKey(
  key: Buffer,
  ivHex: string,
  tagHex: string,
  ciphertextHex: string,
  projectId: string,
  secretName: string,
): string {
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'), {
    authTagLength: 16,
  });
  decipher.setAAD(getSecretContext(projectId, secretName));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));

  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(ciphertextHex, 'hex')),
    decipher.final(),
  ]);

  return plaintext.toString('utf8');
}

export function decryptProjectSecret(
  encryptedValue: string,
  projectId: string,
  secretName: string,
): string {
  if (!encryptedValue) return '';

  const match = ENVELOPE_PATTERN.exec(encryptedValue);
  if (!match) {
    throw new Error(`Invalid or unencrypted secret envelope for ${secretName} in project ${projectId}`);
  }

  const [, ivHex, tagHex, ciphertextHex] = match;
  const candidateKeys = getDecryptionCandidateKeys();

  for (const key of candidateKeys) {
    try {
      return decryptWithKey(key, ivHex!, tagHex!, ciphertextHex!, projectId, secretName);
    } catch {
      // Try next configured compatibility key (e.g. rotated ENCRYPTION_KEY / legacy fallback).
    }
  }

  throw new Error(`Failed to decrypt secret ${secretName} for project ${projectId}`);
}

/**
 * Explicit transition helper for migrating unencrypted legacy development records.
 * Rejects malformed v1 envelopes instead of treating corrupted ciphertext as plaintext.
 */
export function decryptLegacyProjectSecretForMigration(
  storedValue: string,
  projectId: string,
  secretName: string,
): { value: string; wasPlaintext: boolean } {
  if (!storedValue) {
    return { value: '', wasPlaintext: false };
  }

  if (storedValue.startsWith('v1.')) {
    return {
      value: decryptProjectSecret(storedValue, projectId, secretName),
      wasPlaintext: false,
    };
  }

  return { value: storedValue, wasPlaintext: true };
}
