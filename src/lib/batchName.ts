import type { CollectionBeforeOperationHook } from 'payload'

// "Name files as" on Photos: when a file is uploaded with a name set (in a bulk
// upload, set it once with Edit all), the file is renamed to that name as a slug
// plus the next free number: "Gallery 06" → gallery-06-001.webp, gallery-06-002.webp…
// Numbers continue from the highest one already in use, so later batches don't clash.

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export const batchName: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation !== 'create' && operation !== 'update') return args
  const file = req.file
  const raw = (args.data as { nameAs?: unknown } | undefined)?.nameAs
  if (!file || typeof raw !== 'string') return args
  const prefix = slugify(raw)
  if (!prefix) return args

  // Highest number already used for this prefix, e.g. gallery-06-014.webp → 14.
  const pattern = new RegExp(`^${escape(prefix)}-(\\d+)\\.`)
  const existing = await req.payload.find({
    collection: 'media',
    depth: 0,
    limit: 0,
    pagination: false,
    select: { filename: true },
    where: { filename: { like: `${prefix}-` } },
    req,
  })
  let next = 1
  for (const doc of existing.docs) {
    const n = Number(pattern.exec(doc.filename ?? '')?.[1])
    if (n >= next) next = n + 1
  }

  const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : ''
  file.name = `${prefix}-${String(next).padStart(3, '0')}${ext.toLowerCase()}`
  return args
}
