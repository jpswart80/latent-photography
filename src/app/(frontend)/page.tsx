import { Hero, type HeroPhoto } from '@/components/Hero'
import { SelectedWork } from '@/components/SelectedWork'
import { getGalleries, getHome, getSite, toPhoto, type Photo } from '@/lib/content'

export default async function HomePage() {
  const [home, galleries, site] = await Promise.all([getHome(), getGalleries(), getSite()])

  // Each tunnel print links to the gallery it belongs to.
  const owner = new Map<string, { title: string; href: string }>()
  galleries.forEach((g) => g.photos.forEach((p) => { if (!owner.has(p.id)) owner.set(p.id, g) }))
  const hero: HeroPhoto[] = (home.heroPhotos ?? [])
    .map(toPhoto)
    .filter((p): p is Photo => Boolean(p))
    .map((p) => {
      const g = owner.get(p.id)
      return { ...p, href: g?.href, hrefLabel: g ? `View ${g.title}` : undefined }
    })

  const rows = galleries.map((g) => ({ title: g.title, href: g.href, category: g.category, date: g.date, count: g.photos.length, preview: g.preview }))
  const featuredId = home.featured && typeof home.featured === 'object' ? String(home.featured.id) : String(home.featured ?? '')
  const initial = Math.max(0, galleries.findIndex((g) => g.id === featuredId))
  const studio = toPhoto(home.studioPhoto)

  return (
    <main style={{ padding: '0 6px 6px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      {hero.length > 0 && <Hero photos={hero} heading={home.introHeading} line={home.introLine} whatsapp={site.whatsapp} />}

      <SelectedWork rows={rows} initial={initial} />

      <section aria-labelledby="studio-h" className="contain" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '0 6px', marginBlock: 'var(--gap-section)' }}>
        <div style={{ flex: '1 1 420px', minWidth: 0, padding: '4px var(--inset)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 24 }}>
          <div className="label" style={{ color: 'var(--muted)' }}>{home.studioLabel || 'THE STUDIO'}</div>
          <h2 id="studio-h" className="h1" style={{ maxWidth: 520 }}>{home.studioHeading}</h2>
        </div>
        <div className="st-pair" style={{ flex: '1.35 1 560px', minWidth: 0, display: 'flex', gap: 6 }}>
          {studio && (
            <div className="st-photo" style={{ flex: '0.8 1 0', minWidth: 0 }}>
              <img src={studio.src} srcSet={studio.srcSet} sizes="(max-width: 700px) 62vw, min(25vw, 360px)" alt={studio.alt} loading="lazy" draggable={false} style={{ width: '100%', borderRadius: 6, aspectRatio: '2 / 3', objectFit: 'cover', objectPosition: studio.pos }} />
            </div>
          )}
          <div style={{ flex: '1.25 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
            <div style={{ padding: '0 var(--inset)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 24 }}>
              {(home.studioParagraphs ?? []).map((p, i) => (
                <p key={p.id ?? i} style={{ margin: 0, fontSize: 17, lineHeight: 1.6, letterSpacing: 0.2, color: 'var(--body)' }}>{p.text}</p>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
