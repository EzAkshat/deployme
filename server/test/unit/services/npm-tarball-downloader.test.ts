import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_TARBALLS, downloadNpmTarballs } from '../../../src/services/npm-tarball-downloader.js';

describe('npm tarball downloader service', () => {
  test('exports updated MAX_TARBALLS capacity limit (2048)', () => {
    assert.equal(MAX_TARBALLS, 2048);
  });

  test('rejects lockfiles that exceed the tarball limit', async () => {
    const validSha512 = `sha512-${'A'.repeat(86)}==`;
    const packages: Record<string, unknown> = { '': {} };
    for (let i = 0; i <= 2048; i++) {
      packages[`node_modules/pkg-${i}`] = {
        resolved: `https://registry.npmjs.org/pkg-${i}/-/pkg-${i}-1.0.0.tgz`,
        integrity: validSha512,
      };
    }

    const oversizedLockfile = {
      lockfileVersion: 3,
      packages,
    };

    await assert.rejects(
      async () => {
        await downloadNpmTarballs(oversizedLockfile);
      },
      {
        message: 'The npm lockfile exceeds the tarball count limit.',
      },
    );
  });

  test('successfully validates and handles empty dependencies', async () => {
    const emptyLockfile = {
      lockfileVersion: 3,
      packages: {
        '': {},
      },
    };

    const result = await downloadNpmTarballs(emptyLockfile);
    assert.ok(result.directory);
    assert.equal(result.files.length, 0);
    assert.equal(result.totalBytes, 0);
  });
});
