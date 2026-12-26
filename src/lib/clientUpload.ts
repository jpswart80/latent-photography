import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3'
import type { CollectionAfterChangeHook, CollectionBeforeOperationHook } from 'payload'

import { r2Bucket, r2Config, r2Enabled } from './r2'

// Big photos go from the browser straight to R2 (Vercel caps a request at 4.5 MB).
// The browser stores the file as it is; the server then fetches it, converts it to
// WebP under its final name and uploads that next to it. These hooks delete the
// browser's raw copy once the final file is in place, so the bucket holds one original.

const RAW = 'latentRawClientUpload'
let client: S3Client | undefined

// beforeOperation, before any renaming: note the name the browser uploaded under.
export const rememberClientUpload: CollectionBeforeOperationHook = ({ args, req }) => {
  const file = req.file as (typeof req.file & { clientUploadContext?: unknown }) | undefined
  if (file?.clientUploadContext && file.name) {
    req.context = { ...req.context, [RAW]: file.name }
  }
  return args
}

// afterChange: if the final file has another name, the raw copy is left over. Delete it.
export const deleteRawClientUpload: CollectionAfterChangeHook = async ({ doc, req }) => {
  const raw = req.context?.[RAW]
  if (!r2Enabled || typeof raw !== 'string') return doc
  delete req.context[RAW]
  if (!doc._objectKey || raw === doc.filename) return doc

  const key = [doc.prefix, doc._objectKey, raw].filter(Boolean).join('/')
  try {
    client ??= new S3Client(r2Config)
    await client.send(new DeleteObjectCommand({ Bucket: r2Bucket, Key: key }))
  } catch (err) {
    // A leftover raw file costs a little storage; never fail the upload over it.
    req.payload.logger.error({ err, msg: `Could not delete raw upload ${key}` })
  }
  return doc
}
