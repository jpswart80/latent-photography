'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import type { Photo } from '@/lib/content'

import { Roll } from './Roll'

export type WorkRow = { title: string; href: string; category: string; date: string; count: number; preview: Photo[] }

// The galleries as a list. Hovering or focusing a row swaps the preview on the right.
export function SelectedWork({ rows, initial }: { rows: WorkRow[]; initial: number }) {
  const [at, setAt] = useState(initial)
  // Warm every preview once the page is idle, so a hover swaps instantly.
  useEffect(() => {
    const id = setTimeout(() => rows.flatMap((r) => r.preview).forEach((p) => { const i = new Image(); i.sizes = '40vw'; i.srcset = p.srcSet; i.src = p.src }), 2500)
    return () => clearTimeout(id)
  }, [rows])
  const w = rows[at]
  if (!w) return null
  const num = (i: number) => String(i + 1).padStart(2, '0')
  return (
    <section aria-labelledby="work-h" className="contain" style={{ borderRadius: 6, background: 'var(--panel)', display: 'flex', flexWrap: 'wrap', gap: 6, padding: 6 }}>
      <div style={{ flex: '1 1 420px', minWidth: 0, padding: '42px var(--inset)', display: 'flex', flexDirection: 'column', gap: 40 }}>
        <h2 id="work-h" className="h1">Selected work</h2>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' }}>
          {rows.map((r, i) => (
            <li key={r.href} style={{ borderTop: '1px solid var(--line)' }}>
              <Link
                className="row"
                href={r.href}
                onMouseEnter={() => setAt(i)}
                onFocus={() => setAt(i)}
                aria-label={`Open ${r.title}, ${r.count} photos`}
                style={{ display: 'flex', alignItems: 'baseline', gap: 20, padding: '22px 0', color: i === at ? 'var(--text)' : 'var(--muted)' }}
              >
                <span className="label" style={{ width: 28, flex: 'none' }}>{num(i)}</span>
                <span style={{ flex: '1 1 auto', fontSize: 32, lineHeight: 1.1, fontWeight: 200, letterSpacing: -0.3 }}>{r.title}</span>
                <span className="label" style={{ whiteSpace: 'nowrap' }}>{r.category.toUpperCase()} · {r.date}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div style={{ flex: '1.35 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Link href={w.href} aria-label={`Open ${w.title}`} tabIndex={-1} style={{ display: 'flex', gap: 6, height: 'clamp(360px, 44vw, 640px)' }}>
          {w.preview.map((p, k) => (
            <div key={`${at}-${k}`} className="fade" style={{ flex: `${k === 0 ? 0.8 : 1.25} 1 0`, minWidth: 0, borderRadius: 6, overflow: 'hidden' }}>
              <img src={p.src} srcSet={p.srcSet} sizes="(max-width: 980px) 60vw, min(40vw, 580px)" alt={p.alt} draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos }} />
            </div>
          ))}
        </Link>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, padding: '14px var(--inset) 18px' }}>
          <span className="label" style={{ color: 'var(--body)' }}>{w.category.toUpperCase()} · {w.count} PHOTOS</span>
          <Link href={w.href} style={{ fontSize: 13, lineHeight: 1.2, fontWeight: 400 }}><Roll>VIEW GALLERY</Roll></Link>
        </div>
      </div>
    </section>
  )
}
