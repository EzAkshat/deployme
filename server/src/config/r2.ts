import { S3Client } from '@aws-sdk/client-s3';
import { env } from './env.js';

const { R2_BUCKET_NAME, R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = env;

export const isR2Configured = Boolean(
  R2_BUCKET_NAME && R2_ENDPOINT && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY,
);

export const r2BucketName = R2_BUCKET_NAME ?? '';

let _r2: S3Client | null = null;

export function getR2Client(): S3Client {
  if (!isR2Configured) {
    throw new Error('R2 bucket, endpoint, and credentials must be configured');
  }

  if (!_r2) {
    _r2 = new S3Client({
      region: 'auto',
      endpoint: R2_ENDPOINT!,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID!,
        secretAccessKey: R2_SECRET_ACCESS_KEY!,
      },
      maxAttempts: 3,
    });
  }

  return _r2;
}

export const r2 = new Proxy({} as S3Client, {
  get(_target, prop, receiver) {
    const client = getR2Client();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
