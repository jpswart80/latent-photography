import type { Metadata } from 'next'

import { Roll } from '@/components/Roll'
import { getPricing, getSite, toPhoto, waLink } from '@/lib/content'

export const metadata: Metadata = { title: 'Pricing' }

export default async function PricingPage() {
  const [pricing, site] = await Promise.all([getPricing(), getSite()])
  const photo = toPhoto(pricing.photo)
  return (
    <main style={{ padding: 'calc(var(--top) + 62px) 6px 6px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <section className="quote contain">
        <div className="quote-photo">
          {photo && (
            <img src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 900px) 100vw, min(50vw, 720px)" alt={photo.alt} draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: photo.pos }} />
          )}
        </div>
        <div style={{ borderRadius: 6, background: 'var(--panel)', padding: 'clamp(32px, 4.4vw, 64px) clamp(24px, 4.4vw, 64px)', display: 'flex', flexDirection: 'column', gap: 36 }}>
          <div className="label" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, color: 'var(--body)' }}>
            <span>LATENT PHOTOGRAPHY</span>
            <span>PRICE LIST</span>
          </div>
          <h1 className="h1">{pricing.heading}</h1>
          {(pricing.sections ?? []).map((sec) => (
            <div key={sec.id} style={{ display: 'flex', flexDirection: 'column' }}>
              <h2 className="label" style={{ margin: 0, color: 'var(--body)', paddingBottom: 6 }}>{sec.label}</h2>
              <dl style={{ margin: 0 }}>
                {(sec.items ?? []).map((it) => (
                  <div key={it.id} style={{ padding: '14px 0' }}>
                    <div className="leader">
                      <dt>{it.name}</dt>
                      <span aria-hidden="true" className="dots" />
                      <dd className="price" style={{ margin: 0 }}>{it.price}</dd>
                    </div>
                    {it.note && <div className="label" style={{ color: 'var(--body)', paddingTop: 4 }}>{it.note}</div>}
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <div>
            <a href={waLink(site.whatsapp)} target="_blank" rel="noopener" aria-label="Book a shoot on WhatsApp" className="pill">
              <Roll>BOOK A SHOOT</Roll>
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
