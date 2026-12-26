import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-sqlite'

// With drafts on, the admin lists galleries from their version history. Anything
// created before drafts had no history, so it was live on the site but missing from
// the list. Give each existing gallery and page one version: a copy of what is live.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const now = new Date().toISOString()

  const galleries = await payload.find({
    collection: 'galleries',
    depth: 0,
    limit: 0,
    pagination: false,
    req,
  })
  for (const doc of galleries.docs) {
    const { totalDocs } = await payload.countVersions({
      collection: 'galleries',
      where: { parent: { equals: doc.id } },
      req,
    })
    if (totalDocs) continue
    await payload.db.createVersion({
      collectionSlug: 'galleries',
      parent: doc.id,
      versionData: { ...doc, _status: doc._status ?? 'published' },
      autosave: false,
      createdAt: doc.createdAt ?? now,
      updatedAt: doc.updatedAt ?? now,
      req,
    })
  }

  for (const slug of ['home', 'pricing', 'site'] as const) {
    const { totalDocs } = await payload.countGlobalVersions({ global: slug, req })
    if (totalDocs) continue
    const doc = await payload.findGlobal({ slug, depth: 0, req })
    if (!doc.updatedAt) continue // never saved, nothing to copy
    await payload.db.createGlobalVersion({
      globalSlug: slug,
      versionData: { ...doc, _status: doc._status ?? 'published' },
      autosave: false,
      createdAt: doc.createdAt ?? now,
      updatedAt: doc.updatedAt ?? now,
      req,
    })
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {
  // Versions are history; leave them.
}
