import { posix } from 'node:path';
import mime from 'mime-types';
import { UPLOAD_LIMITS } from '../config/upload-limits.js';

export class UploadValidationError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'UploadValidationError';
  }
}

/** Allowed static file extensions for website publication */
const ALLOWED_EXTENSIONS = new Set([
  // Documents & Web Markup
  'html',
  'htm',
  'xml',
  'txt',
  'pdf',
  'md',

  // Styles & Scripts
  'css',
  'js',
  'mjs',
  'cjs',
  'json',
  'map',
  'webmanifest',
  'wasm',

  // Images
  'png',
  'jpg',
  'jpeg',
  'gif',
  'svg',
  'webp',
  'avif',
  'ico',
  'bmp',
  'tiff',

  // Fonts
  'woff',
  'woff2',
  'ttf',
  'otf',
  'eot',

  // Media
  'mp3',
  'wav',
  'ogg',
  'mp4',
  'webm',
]);

/** Blocked sensitive/server-side/executable extensions */
const BLOCKED_EXTENSIONS = new Set([
  'exe',
  'bat',
  'cmd',
  'sh',
  'bin',
  'com',
  'ps1',
  'vbs',
  'php',
  'py',
  'rb',
  'pl',
  'cgi',
  'jar',
  'war',
  'env',
  'key',
  'pem',
  'pfx',
  'p12',
  'crt',
  'cer',
  'der',
]);

/** Source code extensions that indicate unbuilt code */
const SOURCE_CODE_EXTENSIONS = new Set(['jsx', 'tsx', 'ts', 'vue', 'svelte']);

export interface UploadManifestItem {
  path: string;
  size: number;
  sha256?: string;
  mimeType?: string;
}

/**
 * Normalizes a relative path into a canonical forward-slash separated path.
 * Strictly rejects hostile paths (absolute, drive letter, traversal, null bytes, control characters).
 */
export function normalizeUploadPath(rawPath: string): string {
  if (typeof rawPath !== 'string' || rawPath.length === 0) {
    throw new UploadValidationError('EMPTY_PATH', 'File path cannot be empty.');
  }

  // Reject null bytes, control characters, backslashes, colons (drive letters or streams)
  if (/[\0\x01-\x1f\x7f\\:]/.test(rawPath)) {
    throw new UploadValidationError(
      'INVALID_PATH_CHARACTERS',
      `File path contains invalid or control characters: "${rawPath}"`,
    );
  }

  // Reject absolute paths
  if (rawPath.startsWith('/')) {
    throw new UploadValidationError(
      'ABSOLUTE_PATH_REJECTED',
      `Absolute paths are not permitted: "${rawPath}"`,
    );
  }

  // Split and validate segments
  const segments = rawPath.split('/');

  for (const segment of segments) {
    if (segment === '..') {
      throw new UploadValidationError(
        'PATH_TRAVERSAL_REJECTED',
        `Parent directory traversal ("..") is not permitted: "${rawPath}"`,
      );
    }
    if (segment === '.') {
      throw new UploadValidationError(
        'CURRENT_DIR_SEGMENT_REJECTED',
        `Current directory segment (".") is not permitted: "${rawPath}"`,
      );
    }
    if (segment === '') {
      throw new UploadValidationError(
        'CONSECUTIVE_SLASHES_REJECTED',
        `Consecutive slashes are not permitted: "${rawPath}"`,
      );
    }
  }

  const normalized = segments.join('/');

  if (Buffer.byteLength(normalized, 'utf8') > UPLOAD_LIMITS.MAX_PATH_LENGTH) {
    throw new UploadValidationError(
      'PATH_TOO_LONG',
      `Path exceeds maximum allowed length of ${UPLOAD_LIMITS.MAX_PATH_LENGTH} characters.`,
    );
  }

  if (segments.length > UPLOAD_LIMITS.MAX_DIRECTORY_DEPTH) {
    throw new UploadValidationError(
      'DIRECTORY_TOO_DEEP',
      `Directory nesting depth exceeds maximum of ${UPLOAD_LIMITS.MAX_DIRECTORY_DEPTH} levels.`,
    );
  }

  return normalized;
}

/**
 * Checks if a filename or path represents sensitive, secret, or VCS files.
 */
export function isSensitiveOrVCSFile(normalizedPath: string): boolean {
  const baseName = posix.basename(normalizedPath).toLowerCase();
  const segments = normalizedPath.toLowerCase().split('/');

  // VCS and dev folders
  if (segments.includes('.git') || segments.includes('.github') || segments.includes('node_modules')) {
    return true;
  }

  // OS noise
  if (baseName === '.ds_store' || baseName === 'thumbs.db' || baseName === 'desktop.ini') {
    return true;
  }

  // Environment files
  if (baseName === '.env' || baseName.startsWith('.env.')) {
    return true;
  }

  // Private keys and credentials
  if (
    baseName.includes('id_rsa') ||
    baseName.includes('id_ecdsa') ||
    baseName.includes('id_ed25519') ||
    baseName.includes('id_dsa')
  ) {
    return true;
  }

  return false;
}

/**
 * Validates the file extension against static-site policy.
 */
export function validateFileExtension(normalizedPath: string): void {
  const baseName = posix.basename(normalizedPath);
  const ext = posix.extname(baseName).toLowerCase().replace(/^\./, '');

  if (isSensitiveOrVCSFile(normalizedPath)) {
    throw new UploadValidationError(
      'SENSITIVE_FILE_REJECTED',
      `Sensitive, credential, or VCS file rejected: "${normalizedPath}". Exclude this file and try again.`,
    );
  }

  if (BLOCKED_EXTENSIONS.has(ext)) {
    throw new UploadValidationError(
      'EXECUTABLE_FILE_REJECTED',
      `Executable or server-side file type ".${ext}" is not permitted: "${normalizedPath}".`,
    );
  }

  // Must have an approved static extension
  if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
    throw new UploadValidationError(
      'UNSUPPORTED_EXTENSION',
      `Unsupported file extension ".${ext || 'none'}" in "${normalizedPath}". Ready-to-publish static assets only.`,
    );
  }
}

/**
 * Inspects a list of paths and returns warnings if unbuilt source code files are detected.
 */
export function inspectSourceCodeWarnings(paths: string[]): string | null {
  const foundSources: string[] = [];
  let hasPackageJson = false;
  let hasTsConfig = false;

  for (const p of paths) {
    const base = posix.basename(p).toLowerCase();
    const ext = posix.extname(base).toLowerCase().replace(/^\./, '');

    if (base === 'package.json') hasPackageJson = true;
    if (base === 'tsconfig.json') hasTsConfig = true;
    if (SOURCE_CODE_EXTENSIONS.has(ext)) {
      foundSources.push(base);
    }
  }

  if (hasPackageJson || hasTsConfig || foundSources.length > 0) {
    return (
      'Warning: Detected source code files (' +
      [
        hasPackageJson ? 'package.json' : null,
        hasTsConfig ? 'tsconfig.json' : null,
        ...foundSources.slice(0, 3),
      ]
        .filter(Boolean)
        .join(', ') +
      '). DeployMe only hosts built static websites. Build your app locally (e.g. "npm run build") and upload the contents of your "dist/" or "build/" folder.'
    );
  }

  return null;
}

export interface DetectedWebsiteRoot {
  rootPrefix: string;
  normalizedRelativePaths: Map<string, string>;
  hasRootIndexHtml: boolean;
  sourceWarning: string | null;
}

/**
 * Automatically detects whether files are wrapped in an enclosing folder (e.g. "dist/" or "my-site/")
 * and normalizes the website root so "index.html" is at "/".
 */
export function detectWebsiteRoot(rawPaths: string[]): DetectedWebsiteRoot {
  if (rawPaths.length === 0) {
    throw new UploadValidationError('NO_FILES', 'No files were provided.');
  }

  const normalizedList = rawPaths.map((p) => normalizeUploadPath(p));
  const sourceWarning = inspectSourceCodeWarnings(normalizedList);

  // 1. Direct root index.html?
  if (normalizedList.includes('index.html')) {
    const pathMap = new Map<string, string>();
    for (let i = 0; i < rawPaths.length; i++) {
      pathMap.set(rawPaths[i]!, normalizedList[i]!);
    }
    return {
      rootPrefix: '',
      normalizedRelativePaths: pathMap,
      hasRootIndexHtml: true,
      sourceWarning,
    };
  }

  // 2. Check if all files share a common single root directory containing index.html
  const topSegments = new Set<string>();
  for (const p of normalizedList) {
    const segs = p.split('/');
    if (segs.length > 1) {
      topSegments.add(segs[0]!);
    } else {
      // File is at top level but not index.html
      topSegments.add('');
    }
  }

  // If exactly one top directory exists and it contains index.html
  if (topSegments.size === 1) {
    const commonPrefix = [...topSegments][0]!;
    if (commonPrefix && normalizedList.includes(`${commonPrefix}/index.html`)) {
      const pathMap = new Map<string, string>();
      for (let i = 0; i < rawPaths.length; i++) {
        const p = normalizedList[i]!;
        if (p.startsWith(`${commonPrefix}/`)) {
          pathMap.set(rawPaths[i]!, p.slice(commonPrefix.length + 1));
        } else {
          pathMap.set(rawPaths[i]!, p);
        }
      }

      return {
        rootPrefix: commonPrefix,
        normalizedRelativePaths: pathMap,
        hasRootIndexHtml: true,
        sourceWarning,
      };
    }
  }

  // If no root index.html could be found
  const candidates = normalizedList.filter((p) => p.endsWith('/index.html') || p === 'index.html');
  if (candidates.length > 1) {
    throw new UploadValidationError(
      'AMBIGUOUS_INDEX_HTML',
      `Multiple nested index.html files detected (${candidates.join(', ')}). Upload the specific folder containing your website root index.html.`,
    );
  }

  return {
    rootPrefix: '',
    normalizedRelativePaths: new Map(rawPaths.map((r, i) => [r, normalizedList[i]!])),
    hasRootIndexHtml: false,
    sourceWarning,
  };
}

export interface ValidatedUploadManifest {
  items: UploadManifestItem[];
  totalBytes: number;
  fileCount: number;
  hasIndexHtml: boolean;
}

/**
 * Validates the full upload manifest against limits, extensions, safety, and root index.html.
 */
export function validateUploadManifest(items: UploadManifestItem[]): ValidatedUploadManifest {
  if (!Array.isArray(items) || items.length === 0) {
    throw new UploadValidationError('NO_FILES', 'At least one file is required for upload.');
  }

  if (items.length > UPLOAD_LIMITS.MAX_FILE_COUNT) {
    throw new UploadValidationError(
      'TOO_MANY_FILES',
      `Upload contains ${items.length} files, which exceeds the limit of ${UPLOAD_LIMITS.MAX_FILE_COUNT} files.`,
    );
  }

  let totalBytes = 0;
  const seenPaths = new Set<string>();
  const validatedItems: UploadManifestItem[] = [];

  for (const item of items) {
    const normalizedPath = normalizeUploadPath(item.path);

    if (seenPaths.has(normalizedPath)) {
      throw new UploadValidationError(
        'DUPLICATE_PATH',
        `Duplicate path detected in upload: "${normalizedPath}"`,
      );
    }
    seenPaths.add(normalizedPath);

    validateFileExtension(normalizedPath);

    if (!Number.isSafeInteger(item.size) || item.size < 0) {
      throw new UploadValidationError(
        'INVALID_FILE_SIZE',
        `Invalid file size for "${normalizedPath}": ${item.size}`,
      );
    }

    if (item.size > UPLOAD_LIMITS.MAX_FILE_BYTES) {
      throw new UploadValidationError(
        'FILE_TOO_LARGE',
        `File "${normalizedPath}" (${(item.size / 1024 / 1024).toFixed(1)} MB) exceeds the ${UPLOAD_LIMITS.MAX_FILE_BYTES / 1024 / 1024} MB per-file limit.`,
      );
    }

    totalBytes += item.size;

    if (totalBytes > UPLOAD_LIMITS.MAX_TOTAL_BYTES) {
      throw new UploadValidationError(
        'TOTAL_SIZE_EXCEEDED',
        `Total upload size exceeds the maximum limit of ${UPLOAD_LIMITS.MAX_TOTAL_BYTES / 1024 / 1024} MB.`,
      );
    }

    const mimeType = mime.lookup(normalizedPath) || 'application/octet-stream';

    validatedItems.push({
      path: normalizedPath,
      size: item.size,
      sha256: item.sha256,
      mimeType: mime.contentType(mimeType) || mimeType,
    });
  }

  // Reject file/directory name conflicts (e.g. file "assets" and file "assets/main.js")
  for (const path of seenPaths) {
    const segments = path.split('/');
    for (let i = 1; i < segments.length; i++) {
      const parentDir = segments.slice(0, i).join('/');
      if (seenPaths.has(parentDir)) {
        throw new UploadValidationError(
          'PATH_CONFLICT',
          `Conflict between file and directory: "${parentDir}" exists both as a file and directory path.`,
        );
      }
    }
  }

  const hasIndexHtml = seenPaths.has('index.html');
  if (!hasIndexHtml) {
    throw new UploadValidationError(
      'MISSING_INDEX_HTML',
      'The upload must contain a root "index.html" file.',
    );
  }

  return {
    items: validatedItems,
    totalBytes,
    fileCount: validatedItems.length,
    hasIndexHtml,
  };
}
