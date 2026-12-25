import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Galleries } from './collections/Galleries'
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { Home } from './globals/Home'
import { Pricing } from './globals/Pricing'
import { Site } from './globals/Site'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Photos live in a Cloudflare R2 bucket when the R2_* variables are set.
// Without them (local development), uploads are written to ./media.
const r2 = Boolean(process.env.R2_BUCKET && process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID)
const r2Public = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '')

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Latent Photography' },
  },
  collections: [Galleries, Media, Users],
  globals: [Home, Pricing, Site],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({
    // Local: a file. Production: a Turso (libSQL) URL plus its auth token.
    client: {
      url: process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || 'file:./data/latent.db',
      authToken: process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN,
    },
    // Schema changes go through migrations everywhere (npm run migrate:create).
    push: false,
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [
    s3Storage({
      enabled: r2,
      // Keep the storage columns in the schema even without R2, so local and
      // production databases (and their migrations) stay the same.
      alwaysInsertFields: true,
      collections: {
        media: {
          prefix: 'media',
          // Serve straight from the bucket's public domain, not through the app.
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) =>
            `${r2Public}/${prefix ? `${prefix}/` : ''}${encodeURIComponent(filename)}`,
        },
      },
      bucket: process.env.R2_BUCKET || '',
      config: {
        endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        region: 'auto',
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
