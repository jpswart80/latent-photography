import Link from 'next/link'

import type { Gallery, Site } from '@/lib/content'
import { waLink } from '@/lib/content'

import { FooterGalleries } from './FooterGalleries'
import { Wordmark } from './Logo'

export function Footer({ site, galleries }: { site: Site; galleries: Pick<Gallery, 'title' | 'href'>[] }) {
  const year = new Date().getFullYear()
  return (
    <footer style={{ padding: '6px 12px 12px', display: 'flex', flexDirection: 'column', gap: 6, background: 'var(--bg)' }}>
      <div className="fgrid contain">
        <div className="fcell" style={{ alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
          <Link href="/" aria-label="Latent Photography, home" style={{ display: 'block', maxWidth: '100%' }}>
            <Wordmark label={null} style={{ width: 171, maxWidth: '100%', height: 'auto' }} />
          </Link>
          <div className="label" style={{ color: 'var(--muted)' }}>
            © {year} LATENT PHOTOGRAPHY
          </div>
        </div>

        <nav className="fcell" aria-label="Pages">
          <div className="fhead">PAGES</div>
          <Link className="flink flinkrow" href="/">Home</Link>
          <Link className="flink flinkrow" href="/pricing">Pricing</Link>
          {site.termsUrl && (
            <a className="flink flinkrow" href={site.termsUrl}>Terms</a>
          )}
        </nav>

        <FooterGalleries galleries={galleries} />

        <div className="fcell" style={{ gap: 16 }}>
          <div className="fhead" style={{ paddingBottom: 4 }}>STUDIO</div>
          {site.phoneDisplay && (
            <div>
              <div className="label" style={{ color: 'var(--body)' }}>PHONE</div>
              <a className="flink" href={`tel:${site.phoneTel}`} style={{ display: 'inline-block', fontSize: 15, lineHeight: 1.6, letterSpacing: 0.2 }}>
                {site.phoneDisplay}
              </a>
            </div>
          )}
          <div>
            <div className="label" style={{ color: 'var(--body)' }}>BOOKING</div>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, letterSpacing: 0.2 }}>
              Message me on{' '}
              <a className="flink u" href={waLink(site.whatsapp)} target="_blank" rel="noopener">
                WhatsApp
              </a>
            </p>
          </div>
          {site.address && (
            <div>
              <div className="label" style={{ color: 'var(--body)' }}>ADDRESS</div>
              <div style={{ fontSize: 15, lineHeight: 1.6, letterSpacing: 0.2 }}>{site.address}</div>
            </div>
          )}
        </div>

        <div className="fcell">
          <div className="fhead">ELSEWHERE</div>
          {site.instagram ? (
            <a className="flink flinkrow" href={site.instagram} target="_blank" rel="noopener">Instagram</a>
          ) : (
            <span className="flinkrow" style={{ color: 'var(--muted)' }}>Instagram</span>
          )}
        </div>
      </div>
    </footer>
  )
}
