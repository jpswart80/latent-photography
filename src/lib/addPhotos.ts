import type { CollectionBeforeValidateHook } from 'payload'

type Row = { image?: unknown; shape?: string | null; id?: string | null }

const idOf = (value: unknown) =>
  value && typeof value === 'object' && 'id' in value ? (value as { id: unknown }).id : value

// Moves photos picked in "Add photos" to the end of the Photos list, skipping ones already in it.
// Runs before validation so a new gallery can be saved with only "Add photos" filled.
export const addPhotos: CollectionBeforeValidateHook = ({ data }) => {
  if (!data) return data
  const picked = Array.isArray(data.addPhotos) ? data.addPhotos.map(idOf) : []
  delete data.addPhotos
  if (!picked.length) return data

  const rows: Row[] = Array.isArray(data.photos) ? data.photos : []
  const have = new Set(rows.map((row) => String(idOf(row.image))))
  for (const id of picked) {
    if (id == null || have.has(String(id))) continue
    have.add(String(id))
    rows.push({ image: id, shape: 'original' })
  }
  data.photos = rows
  return data
}
