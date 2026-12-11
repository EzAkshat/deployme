/**
 * Centralized, configurable upload limits and abuse protection thresholds.
 * Defaults are conservative and safe for static site publishing.
 */

function parseEnvInt(name: string, fallback: number): number {
  const val = process.env[name];
  if (!val) return fallback;
  const parsed = parseInt(val, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const UPLOAD_LIMITS = {
  /** Maximum total bytes across all files in a single upload (Default: 100 MB) */
  MAX_TOTAL_BYTES: parseEnvInt('DEPLOYME_MAX_UPLOAD_TOTAL_BYTES', 100 * 1024 * 1024),

  /** Maximum bytes for any single file (Default: 25 MB) */
  MAX_FILE_BYTES: parseEnvInt('DEPLOYME_MAX_UPLOAD_FILE_BYTES', 25 * 1024 * 1024),

  /** Maximum file count in a single upload (Default: 1,000 files) */
  MAX_FILE_COUNT: parseEnvInt('DEPLOYME_MAX_UPLOAD_FILE_COUNT', 1_000),

  /** Maximum path length in bytes (Default: 1,024 characters) */
  MAX_PATH_LENGTH: 1_024,

  /** Maximum directory nesting depth (Default: 16 levels) */
  MAX_DIRECTORY_DEPTH: 16,

  /** Maximum active concurrent uploads per user (Default: 2) */
  MAX_CONCURRENT_UPLOADS_PER_USER: parseEnvInt('DEPLOYME_MAX_CONCURRENT_UPLOADS', 2),

  /** Lifetime of a pending/uploading session before expiration (Default: 30 minutes) */
  SESSION_TTL_MS: parseEnvInt('DEPLOYME_UPLOAD_SESSION_TTL_MS', 30 * 60 * 1000),

  /** Inactivity / transfer stream timeout (Default: 60 seconds) */
  TRANSFER_TIMEOUT_MS: parseEnvInt('DEPLOYME_UPLOAD_TRANSFER_TIMEOUT_MS', 60 * 1000),
} as const;
