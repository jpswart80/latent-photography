import type { Payload, PayloadRequest } from 'payload'

// Each photo carries a read-only "Used in" list (Gallery 03, Hero, Studio, Pricing),
// so the Photos list in the CMS shows where a photo appears. Photos used nowhere
// get "Not used", which makes clean-up a filter away.
export const NOT_USED = 'Not used'

const idOf = (v: unknown): number | string | null => {
  if (v == null) return null
  if (typeof v === 'object') return ((v as { id?: number | string }).id ?? null) as number | string | null
  return v as number | string
}

// Recompute usage for every photo. The site has tens of photos, not thousands,
// so a full sweep after each content save is simple and always correct.
export async function syncUsage(payload: Payload, req?: PayloadRequest) {
  const usage = new Map<string, Set<string>>()
  const add = (v: unknown, label: string) => {
    const id = idOf(v)
    if (id == null) return
    const key = String(id)
    if (!usage.has(key)) usage.set(key, new Set())
    usage.get(key)!.add(label)
  }

  const galleries = await payload.find({ collection: 'galleries', depth: 0, limit: 0, pagination: false, req })
  for (const g of galleries.docs) {
    const label = g.title || `Gallery ${g.slug}`
    for (const row of g.photos ?? []) add(row.image, label)
    add(g.cover, label)
    add(g.previewSmall, label)
    add(g.previewLarge, label)
  }

  const home = await payload.findGlobal({ slug: 'home', depth: 0, req })
  for (const photo of home.heroPhotos ?? []) add(photo, 'Hero')
  add(home.studioPhoto, 'Studio')

  const pricing = await payload.findGlobal({ slug: 'pricing', depth: 0, req })
  add(pricing.photo, 'Pricing')

  const media = await payload.find({ collection: 'media', depth: 0, limit: 0, pagination: false, req })
  for (const m of media.docs) {
    const next = [...(usage.get(String(m.id)) ?? [])].sort()
    const value = next.length ? next : [NOT_USED]
    const current = (m.usedIn ?? []) as string[]
    if (current.join('|') === value.join('|')) continue
    // Straight to the database: no hooks, no re-upload, no revalidation loop.
    await payload.db.updateOne({ collection: 'media', id: m.id, data: { usedIn: value }, req })
  }
}

// afterChange / afterDelete hook for galleries and the Home and Pricing globals.
// A failed sweep is logged, never allowed to block saving content.
export const syncUsageHook = async ({ req }: { req: PayloadRequest }) => {
  try {
    await syncUsage(req.payload, req)
  } catch (err) {
    req.payload.logger.error({ err, msg: 'Could not update photo usage' })
  }
}
