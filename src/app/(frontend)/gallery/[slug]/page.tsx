import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { GalleryWall } from '@/components/GalleryWall'
import { getGalleries } from '@/lib/content'

type Params = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const galleries = await getGalleries()
  return galleries.map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const g = (await getGalleries()).find((x) => x.slug === slug)
  if (!g) return {}
  return { title: g.title, description: `${g.category}, ${g.date}. ${g.photos.length} photos.`, openGraph: { images: [g.cover.src] } }
}

export default async function GalleryPage({ params }: Params) {
  const { slug } = await params
  const all = await getGalleries()
  const i = all.findIndex((g) => g.slug === slug)
  if (i < 0) notFound()
  const g = all[i]
  const prev = all[(i - 1 + all.length) % all.length]
  const next = all[(i + 1) % all.length]
  return (
    <main style={{ padding: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <GalleryWall
        title={g.title}
        category={g.category}
        photos={g.photos}
        prev={{ title: prev.title, href: prev.href }}
        next={{ title: next.title, href: next.href }}
      />
    </main>
  )
}
