import test from 'node:test';
import assert from 'node:assert/strict';

// Import or replicate inspectClientFiles for testing the client algorithm
const MAX_TOTAL_BYTES = 100 * 1024 * 1024;
const MAX_FILE_BYTES = 25 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set([
  'html', 'htm', 'css', 'js', 'mjs', 'cjs', 'json', 'svg', 'png',
  'jpg', 'jpeg', 'gif', 'webp', 'avif', 'ico', 'bmp', 'tiff',
  'woff', 'woff2', 'ttf', 'otf', 'eot', 'mp4', 'webm', 'ogv',
  'mp3', 'wav', 'ogg', 'aac', 'flac', 'pdf', 'txt', 'md', 'xml',
  'map', 'webmanifest', 'wasm',
]);

const BLOCKED_EXTENSIONS = new Set([
  'exe', 'dll', 'sh', 'bash', 'bat', 'cmd', 'bin', 'com', 'ps1',
  'php', 'py', 'rb', 'env', 'key', 'pem', 'pfx', 'p12', 'crt', 'cer', 'der',
]);

const SOURCE_CODE_EXTENSIONS = new Set([
  'ts', 'tsx', 'jsx', 'vue', 'svelte', 'scss', 'sass', 'less',
]);

function inspectFiles(files) {
  if (files.length === 0) {
    return { ok: false, error: 'No files selected.' };
  }

  const meaningful = files.filter(f => {
    const lower = f.path.toLowerCase();
    const base = lower.split('/').pop();
    if (lower.includes('.git') || lower.includes('node_modules')) return false;
    if (base === '.ds_store' || base === 'thumbs.db') return false;
    return true;
  });

  if (meaningful.length === 0) {
    return { ok: false, error: 'All files were noise.' };
  }

  let totalBytes = 0;
  let hasPackageJson = false;
  const sources = [];

  for (const f of meaningful) {
    totalBytes += f.size;
    if (f.size > MAX_FILE_BYTES) return { ok: false, error: 'File too large' };

    const base = f.path.split('/').pop().toLowerCase();
    const ext = base.includes('.') ? base.split('.').pop() : '';

    if (base === 'package.json') hasPackageJson = true;
    if (SOURCE_CODE_EXTENSIONS.has(ext)) sources.push(base);
    if (BLOCKED_EXTENSIONS.has(ext)) return { ok: false, error: 'Blocked extension' };
    if (!ext || !ALLOWED_EXTENSIONS.has(ext)) return { ok: false, error: 'Unsupported extension' };
  }

  if (totalBytes > MAX_TOTAL_BYTES) return { ok: false, error: 'Total size exceeded' };

  const hasRootIndex = meaningful.some(f => f.path.toLowerCase() === 'index.html');
  let rootPrefix = '';

  if (!hasRootIndex) {
    const indexFiles = meaningful.filter(f => f.path.toLowerCase().endsWith('/index.html'));
    if (indexFiles.length === 0) return { ok: false, error: 'Missing index.html' };

    const prefix = indexFiles[0].path.slice(0, indexFiles[0].path.lastIndexOf('index.html'));
    if (meaningful.every(f => f.path.startsWith(prefix))) {
      rootPrefix = prefix.replace(/\/$/, '');
    } else {
      return { ok: false, error: 'Ambiguous root' };
    }
  }

  let warning;
  if (hasPackageJson || sources.length > 0) {
    warning = 'Unbuilt source code detected.';
  }

  return { ok: true, rootPrefix, fileCount: meaningful.length, totalBytes, warning };
}

test('inspectFiles detects root index.html', () => {
  const files = [
    { path: 'index.html', size: 100 },
    { path: 'assets/app.js', size: 200 },
  ];
  const res = inspectFiles(files);
  assert.equal(res.ok, true);
  assert.equal(res.rootPrefix, '');
  assert.equal(res.fileCount, 2);
});

test('inspectFiles detects and strips wrapper directory (dist/)', () => {
  const files = [
    { path: 'dist/index.html', size: 100 },
    { path: 'dist/style.css', size: 200 },
  ];
  const res = inspectFiles(files);
  assert.equal(res.ok, true);
  assert.equal(res.rootPrefix, 'dist');
  assert.equal(res.fileCount, 2);
});

test('inspectFiles rejects upload without index.html', () => {
  const files = [
    { path: 'about.html', size: 100 },
    { path: 'style.css', size: 200 },
  ];
  const res = inspectFiles(files);
  assert.equal(res.ok, false);
  assert.match(res.error, /Missing index\.html/);
});

test('inspectFiles warns when unbuilt source code is detected', () => {
  const files = [
    { path: 'package.json', size: 100 },
    { path: 'index.html', size: 200 },
  ];
  const res = inspectFiles(files);
  assert.equal(res.ok, true);
  assert.match(res.warning, /Unbuilt source code/);
});

test('inspectFiles rejects executable files (.sh, .exe)', () => {
  const files = [
    { path: 'index.html', size: 100 },
    { path: 'deploy.sh', size: 200 },
  ];
  const res = inspectFiles(files);
  assert.equal(res.ok, false);
  assert.match(res.error, /Blocked extension/);
});

test('inspectFiles ignores OS noise (.DS_Store)', () => {
  const files = [
    { path: '.DS_Store', size: 100 },
    { path: 'index.html', size: 100 },
  ];
  const res = inspectFiles(files);
  assert.equal(res.ok, true);
  assert.equal(res.fileCount, 1);
});

test('inspectFiles allows webmanifest/md and rejects key or extensionless files', () => {
  const allowed = inspectFiles([
    { path: 'index.html', size: 100 },
    { path: 'site.webmanifest', size: 50 },
    { path: 'README.md', size: 50 },
  ]);
  assert.equal(allowed.ok, true);

  const blockedKey = inspectFiles([
    { path: 'index.html', size: 100 },
    { path: 'tls.key', size: 50 },
  ]);
  assert.equal(blockedKey.ok, false);
  assert.match(blockedKey.error, /Blocked extension/);

  const noExt = inspectFiles([
    { path: 'index.html', size: 100 },
    { path: 'Makefile', size: 50 },
  ]);
  assert.equal(noExt.ok, false);
  assert.match(noExt.error, /Unsupported extension/);
});
