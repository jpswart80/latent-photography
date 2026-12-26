import type { S3ClientConfig } from '@aws-sdk/client-s3'

// Photos live in a Cloudflare R2 bucket when the R2_* variables are set.
// Without them (local development), uploads are written to ./media.
export const r2Enabled = Boolean(
  process.env.R2_BUCKET && process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID,
)
export const r2Bucket = process.env.R2_BUCKET || ''
export const r2PublicURL = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '')
export const r2Config: S3ClientConfig = {
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  region: 'auto',
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
}
