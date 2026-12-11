const RESERVED_SECRET_NAMES = new Set([
  'PATH',
  'HOME',
  'SHELL',
  'USER',
  'LOGNAME',
  'UID',
  'GID',
  'PWD',
  'OLDPWD',
  'TMPDIR',
  'TEMP',
  'TMP',
  'CI',
  'NODE_OPTIONS',
  'NODE_EXTRA_CA_CERTS',
  'UV_THREADPOOL_SIZE',
  'SSL_CERT_FILE',
  'SSL_CERT_DIR',
  'HTTPS_PROXY',
  'HTTP_PROXY',
  'NO_PROXY',
]);

const RESERVED_SECRET_PREFIXES = [
  'LD_',
  'DYLD_',
  'NPM_CONFIG_',
  'PNPM_',
  'COREPACK_',
  'XDG_',
  'DEPLOYME_',
];

export const SECRET_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function isAllowedProjectSecretName(name: string): boolean {
  if (!name || name.length > 100 || !SECRET_NAME_PATTERN.test(name)) {
    return false;
  }

  const upper = name.toUpperCase();

  if (RESERVED_SECRET_NAMES.has(upper)) {
    return false;
  }

  if (RESERVED_SECRET_PREFIXES.some((prefix) => upper.startsWith(prefix))) {
    return false;
  }

  return true;
}

export function redactSecretValues(text: string, secretValues: readonly string[]): string {
  if (!text || secretValues.length === 0) {
    return text;
  }

  let output = text;
  for (const secret of secretValues) {
    if (secret.length >= 4 && output.includes(secret)) {
      output = output.split(secret).join('[REDACTED]');
    }
  }

  return output;
}

export function normalizeRedactedSecretValues(values: Iterable<string>): string[] {
  const unique = new Set<string>();
  for (const value of values) {
    if (typeof value === 'string' && value.length >= 4) {
      unique.add(value);
    }
  }

  // Replace longer secrets first so partial substrings do not leave fragments exposed.
  return [...unique].sort((a, b) => b.length - a.length);
}
