import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Gallery as GalleryDoc, Media } from '@/payload-types'

export type Photo = {
  id: string
  alt: string
  /** A good default for a tile. */
  src: string
  srcSet: string
  /** The biggest version, for the photo viewer. */
  full: string
  thumb: string
  width: number
  height: number
  /** CSS object-position, from the focal point set in the CMS. */
  pos: string
}

export type GalleryPhoto = Photo & { shape: number }

export type Gallery = {
  id: string
  slug: string
  title: string
  category: string
  date: string
  href: string
  photos: GalleryPhoto[]
  cover: Photo
  preview: [Photo, Photo] | [Photo]
}

export type Site = {
  whatsapp: string
  phoneDisplay: string
  phoneTel: string
  address: string
  instagram: string | null
  termsUrl: string | null
}

const payload = cache(() => getPayload({ config }))

export const toPhoto = (m: Media | number | null | undefined): Photo | null => {
  if (!m || typeof m !== 'object' || !m.url) return null
  const s = m.sizes ?? {}
  const steps = [s.thumb, s.medium, s.large, s.xlarge]
    .filter((x): x is { url: string; width: number } => Boolean(x?.url && x.width))
    .map((x) => `${x.url} ${x.width}w`)
  if (m.width) steps.push(`${m.url} ${m.width}w`)
  return {
    id: String(m.id),
    alt: m.alt,
    src: s.large?.url || s.medium?.url || m.url,
    srcSet: steps.join(', '),
    full: s.xlarge?.url || m.url,
    thumb: s.thumb?.url || s.medium?.url || m.url,
    width: m.width || 1200,
    height: m.height || 1800,
    pos: `${m.focalX ?? 50}% ${m.focalY ?? 50}%`,
  }
}

const monthYear = (iso: string) => {
  const d = new Date(iso)
  return `${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`
}

const toGallery = (g: GalleryDoc): Gallery => {
  const photos = (g.photos ?? [])
    .map((p) => {
      const ph = toPhoto(p.image)
      if (!ph) return null
      const shape = p.shape && p.shape !== 'original' ? Number(p.shape) : ph.height / ph.width
      return { ...ph, shape }
    })
    .filter((p): p is GalleryPhoto => Boolean(p))
  const first = photos[0]
  const small = toPhoto(g.previewSmall) ?? photos[0]
  const large = toPhoto(g.previewLarge) ?? photos[1]
  return {
    id: String(g.id),
    slug: g.slug,
    title: g.title,
    category: g.category,
    date: monthYear(g.date),
    href: `/gallery/${g.slug}`,
    photos,
    cover: toPhoto(g.cover) ?? first,
    preview: large ? [small, large] : [small],
  }
}

export const getGalleries = cache(async (): Promise<Gallery[]> => {
  const p = await payload()
  const res = await p.find({
    collection: 'galleries',
    where: { _status: { equals: 'published' } },
    sort: '_order',
    depth: 1,
    limit: 200,
  })
  return res.docs.map(toGallery).filter((g) => g.photos.length > 0)
})

export const getSite = cache(async (): Promise<Site> => {
  const p = await payload()
  const s = await p.findGlobal({ slug: 'site' })
  return {
    whatsapp: s.whatsapp || '27679140539',
    phoneDisplay: s.phoneDisplay || '',
    phoneTel: s.phoneTel || '',
    address: s.address || '',
    instagram: s.instagram || null,
    termsUrl: s.termsUrl || null,
  }
})

export const getHome = cache(async () => {
  const p = await payload()
  return p.findGlobal({ slug: 'home', depth: 1 })
})

export const getPricing = cache(async () => {
  const p = await payload()
  return p.findGlobal({ slug: 'pricing', depth: 1 })
})

export const waLink = (number: string) => `https://wa.me/${number.replace(/\D/g, '')}`
