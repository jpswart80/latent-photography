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
import { r2Bucket, r2Config, r2Enabled, r2PublicURL } from './lib/r2'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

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
      enabled: r2Enabled,
      // Keep the storage columns in the schema even without R2, so local and
      // production databases (and their migrations) stay the same.
      alwaysInsertFields: true,
      // The browser uploads straight to R2, so photo size is not limited by Vercel's
      // 4.5 MB request cap. Needs a CORS rule on the bucket allowing PUT from the site.
      clientUploads: true,
      collections: {
        media: {
          prefix: 'media',
          // Serve straight from the bucket's public domain, not through the app.
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) =>
            `${r2PublicURL}/${prefix ? `${prefix}/` : ''}${encodeURIComponent(filename)}`,
        },
      },
      bucket: r2Bucket,
      config: r2Config,
    }),
  ],
})
