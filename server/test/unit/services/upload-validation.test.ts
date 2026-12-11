import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  detectWebsiteRoot,
  inspectSourceCodeWarnings,
  isSensitiveOrVCSFile,
  normalizeUploadPath,
  UploadValidationError,
  validateFileExtension,
  validateUploadManifest,
} from '../../../src/services/upload-validation.js';

describe('upload validation service', () => {
  describe('normalizeUploadPath', () => {
    it('normalizes valid relative paths', () => {
      assert.equal(normalizeUploadPath('index.html'), 'index.html');
      assert.equal(normalizeUploadPath('assets/css/style.css'), 'assets/css/style.css');
      assert.equal(normalizeUploadPath('dist/app.js'), 'dist/app.js');
    });

    it('rejects path traversal with parent directories (..)', () => {
      assert.throws(
        () => normalizeUploadPath('../secret.txt'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          (err.code === 'PATH_TRAVERSAL_REJECTED' || err.code === 'ABSOLUTE_PATH_REJECTED'),
      );
      assert.throws(
        () => normalizeUploadPath('sub/../../secret.txt'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'PATH_TRAVERSAL_REJECTED',
      );
    });

    it('rejects null bytes and backslashes with INVALID_PATH_CHARACTERS', () => {
      assert.throws(
        () => normalizeUploadPath('index.html\0.exe'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'INVALID_PATH_CHARACTERS',
      );
      assert.throws(
        () => normalizeUploadPath('assets\\style.css'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'INVALID_PATH_CHARACTERS',
      );
    });

    it('rejects consecutive slashes', () => {
      assert.throws(
        () => normalizeUploadPath('assets//css/style.css'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'CONSECUTIVE_SLASHES_REJECTED',
      );
    });

    it('rejects directory nesting deeper than 16 levels', () => {
      const deepPath = Array(17).fill('dir').join('/') + '/index.html';
      assert.throws(
        () => normalizeUploadPath(deepPath),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'DIRECTORY_TOO_DEEP',
      );
    });

    it('rejects paths exceeding maximum length (1024 bytes)', () => {
      const longName = 'a'.repeat(1020) + '.html';
      assert.throws(
        () => normalizeUploadPath(longName),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'PATH_TOO_LONG',
      );
    });
  });

  describe('isSensitiveOrVCSFile', () => {
    it('detects git and github folders', () => {
      assert.equal(isSensitiveOrVCSFile('.git/config'), true);
      assert.equal(isSensitiveOrVCSFile('.github/workflows/deploy.yml'), true);
      assert.equal(isSensitiveOrVCSFile('node_modules/pkg/index.js'), true);
    });

    it('detects OS metadata files', () => {
      assert.equal(isSensitiveOrVCSFile('.DS_Store'), true);
      assert.equal(isSensitiveOrVCSFile('sub/.ds_store'), true);
      assert.equal(isSensitiveOrVCSFile('Thumbs.db'), true);
      assert.equal(isSensitiveOrVCSFile('desktop.ini'), true);
    });

    it('detects environment files and private keys', () => {
      assert.equal(isSensitiveOrVCSFile('.env'), true);
      assert.equal(isSensitiveOrVCSFile('.env.production'), true);
      assert.equal(isSensitiveOrVCSFile('keys/id_rsa'), true);
      assert.equal(isSensitiveOrVCSFile('id_ed25519'), true);
    });

    it('returns false for ordinary static files', () => {
      assert.equal(isSensitiveOrVCSFile('index.html'), false);
      assert.equal(isSensitiveOrVCSFile('assets/app.js'), false);
      assert.equal(isSensitiveOrVCSFile('images/bg.jpg'), false);
    });
  });

  describe('validateFileExtension', () => {
    it('accepts standard static assets', () => {
      assert.doesNotThrow(() => validateFileExtension('index.html'));
      assert.doesNotThrow(() => validateFileExtension('style.css'));
      assert.doesNotThrow(() => validateFileExtension('bundle.js'));
      assert.doesNotThrow(() => validateFileExtension('image.png'));
      assert.doesNotThrow(() => validateFileExtension('icon.svg'));
      assert.doesNotThrow(() => validateFileExtension('font.woff2'));
      assert.doesNotThrow(() => validateFileExtension('module.wasm'));
      assert.doesNotThrow(() => validateFileExtension('data.json'));
    });

    it('rejects executable and server-side files', () => {
      assert.throws(
        () => validateFileExtension('script.sh'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'EXECUTABLE_FILE_REJECTED',
      );
      assert.throws(
        () => validateFileExtension('server.php'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'EXECUTABLE_FILE_REJECTED',
      );
      assert.throws(
        () => validateFileExtension('runner.exe'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'EXECUTABLE_FILE_REJECTED',
      );
      assert.throws(
        () => validateFileExtension('batch.cmd'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'EXECUTABLE_FILE_REJECTED',
      );
    });

    it('rejects sensitive files', () => {
      assert.throws(
        () => validateFileExtension('.env'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'SENSITIVE_FILE_REJECTED',
      );
    });

    it('rejects unapproved or unknown extensions', () => {
      assert.throws(
        () => validateFileExtension('archive.unknownext'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'UNSUPPORTED_EXTENSION',
      );
      assert.throws(
        () => validateFileExtension('noextension'),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'UNSUPPORTED_EXTENSION',
      );
    });
  });

  describe('inspectSourceCodeWarnings', () => {
    it('returns warning when package.json or tsconfig.json is present', () => {
      const warning = inspectSourceCodeWarnings([
        'package.json',
        'src/App.tsx',
        'dist/index.html',
      ]);
      assert.ok(warning);
      assert.match(warning!, /package\.json/);
      assert.match(warning!, /dist\//);
    });

    it('returns null when only built static files are present', () => {
      const warning = inspectSourceCodeWarnings([
        'index.html',
        'assets/index.js',
        'assets/index.css',
      ]);
      assert.equal(warning, null);
    });
  });

  describe('detectWebsiteRoot', () => {
    it('detects root index.html with no wrapper prefix', () => {
      const result = detectWebsiteRoot([
        'index.html',
        'style.css',
        'js/app.js',
      ]);
      assert.equal(result.rootPrefix, '');
      assert.equal(result.hasRootIndexHtml, true);
      assert.equal(result.normalizedRelativePaths.get('index.html'), 'index.html');
      assert.equal(result.normalizedRelativePaths.get('style.css'), 'style.css');
    });

    it('detects and strips enclosing folder wrapper (e.g. dist/)', () => {
      const result = detectWebsiteRoot([
        'dist/index.html',
        'dist/style.css',
        'dist/assets/app.js',
      ]);
      assert.equal(result.rootPrefix, 'dist');
      assert.equal(result.hasRootIndexHtml, true);
      assert.equal(result.normalizedRelativePaths.get('dist/index.html'), 'index.html');
      assert.equal(result.normalizedRelativePaths.get('dist/style.css'), 'style.css');
      assert.equal(result.normalizedRelativePaths.get('dist/assets/app.js'), 'assets/app.js');
    });

    it('reports hasRootIndexHtml: false when no index.html is present', () => {
      const result = detectWebsiteRoot(['about.html', 'style.css']);
      assert.equal(result.hasRootIndexHtml, false);
      assert.equal(result.rootPrefix, '');
    });

    it('throws AMBIGUOUS_INDEX_HTML when index.html exists in multiple disjoint folders', () => {
      assert.throws(
        () =>
          detectWebsiteRoot([
            'site-a/index.html',
            'site-a/style.css',
            'site-b/index.html',
            'site-b/style.css',
          ]),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'AMBIGUOUS_INDEX_HTML',
      );
    });
  });

  describe('validateUploadManifest', () => {
    it('validates a correct manifest and detects items', () => {
      const manifest = [
        { path: 'index.html', size: 1024, contentType: 'text/html' },
        { path: 'style.css', size: 2048, contentType: 'text/css' },
      ];
      const validated = validateUploadManifest(manifest);
      assert.equal(validated.fileCount, 2);
      assert.equal(validated.totalBytes, 3072);
      assert.equal(validated.hasIndexHtml, true);
      assert.equal(validated.items[0].path, 'index.html');
      assert.equal(validated.items[1].path, 'style.css');
    });

    it('rejects empty manifest', () => {
      assert.throws(
        () => validateUploadManifest([]),
        (err: unknown) =>
          err instanceof UploadValidationError && err.code === 'NO_FILES',
      );
    });

    it('rejects files exceeding 25MB single file limit', () => {
      const manifest = [
        { path: 'index.html', size: 100 },
        { path: 'video.mp4', size: 26 * 1024 * 1024 },
      ];
      assert.throws(
        () => validateUploadManifest(manifest),
        (err: unknown) =>
          err instanceof UploadValidationError && err.code === 'FILE_TOO_LARGE',
      );
    });

    it('rejects total size exceeding 100MB limit', () => {
      const manifest = [
        { path: 'index.html', size: 100 },
        { path: 'file1.js', size: 24 * 1024 * 1024 },
        { path: 'file2.js', size: 24 * 1024 * 1024 },
        { path: 'file3.js', size: 24 * 1024 * 1024 },
        { path: 'file4.js', size: 24 * 1024 * 1024 },
        { path: 'file5.js', size: 24 * 1024 * 1024 },
      ];
      assert.throws(
        () => validateUploadManifest(manifest),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'TOTAL_SIZE_EXCEEDED',
      );
    });

    it('rejects duplicate normalized paths in manifest', () => {
      const manifest = [
        { path: 'index.html', size: 100 },
        { path: 'index.html', size: 100 },
      ];
      assert.throws(
        () => validateUploadManifest(manifest),
        (err: unknown) =>
          err instanceof UploadValidationError &&
          err.code === 'DUPLICATE_PATH',
      );
    });
  });
});
