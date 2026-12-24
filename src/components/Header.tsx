'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { Wordmark } from './Logo'
import { Roll } from './Roll'

export type MenuGallery = { title: string; href: string; category: string; thumb: string; pos: string }

export function Header({ galleries, whatsapp }: { galleries: MenuGallery[]; whatsapp: string }) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const current = galleries.findIndex((g) => g.href === path)
  const [at, setAt] = useState<number | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const wide = useRef<HTMLDivElement>(null)

  // Close the menu on navigation.
  useEffect(() => {
    setOpen(false)
    setAt(null)
  }, [path])

  // Close it when the visitor presses outside it.
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      const bars = root.current ? [...root.current.querySelectorAll('.bar')] : []
      if (!bars.some((b) => b.contains(e.target as Node))) setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  // On a gallery page, the phone swipe row opens with that gallery in view.
  useEffect(() => {
    const el = wide.current
    const now = el?.querySelector('[aria-current="page"]')
    if (el && now) el.scrollLeft += now.getBoundingClientRect().left - el.getBoundingClientRect().left - 20
  }, [open])

  // The bar shrinks once the visitor is under way, and grows back near the end.
  useEffect(() => {
    const html = document.documentElement
    const head = () => {
      const vh = innerHeight
      let less = false
      const hero = document.querySelector('[data-hero]')
      const gallery = document.querySelector('[data-gallery]')
      if (hero) {
        const main = hero.closest('main')
        less = hero.getBoundingClientRect().bottom < vh * 0.5 && (main?.getBoundingClientRect().bottom ?? 0) > vh * 0.75
      } else if (gallery) {
        less = scrollY >= 24 && gallery.getBoundingClientRect().bottom > vh + 8
      }
      html.dataset.head = less ? 'less' : 'full'
    }
    head()
    addEventListener('scroll', head, { passive: true })
    addEventListener('resize', head)
    return () => {
      removeEventListener('scroll', head)
      removeEventListener('resize', head)
      html.dataset.head = 'full'
    }
  }, [path])

  const toggleTheme = useCallback(() => {
    const html = document.documentElement
    const next = html.dataset.theme === 'light' ? 'dark' : 'light'
    html.dataset.theme = next
    try {
      localStorage.setItem('portfolio-theme', next)
    } catch {}
  }, [])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      setOpen(false)
      root.current?.querySelector<HTMLButtonElement>('[aria-expanded]')?.focus()
    }
  }

  const shown = at ?? Math.max(0, current)
  const wa = `https://wa.me/${whatsapp.replace(/\D/g, '')}`

  return (
    <div className="navw">
      <div className="nav-root" ref={root} onKeyDown={onKey}>
        <nav className="bar navbar" aria-label="Main">
          <Link href="/" aria-label="Latent Photography, home" style={{ flex: '1 1 auto', height: 44, display: 'flex', alignItems: 'center' }}>
            <Wordmark label={null} />
          </Link>
          <button type="button" className="chip" aria-label="Switch light or dark" onClick={toggleTheme} style={{ width: 44, padding: 0 }}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
              <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            className="chip"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
            style={{ minWidth: 72, padding: '0 16px' }}
          >
            <Roll letters>{open ? 'CLOSE' : 'MENU'}</Roll>
          </button>
        </nav>

        {open && (
          <div className="bar drop" id="site-menu">
            {/* Wide screens: names, with the photo of the one in focus. */}
            <div className="o-names" style={{ flexDirection: "column", gap: 10 }}>
              <div className="m-head">GALLERIES</div>
              <div className="m-names">
                <div className="m-list">
                  {galleries.map((g, i) => (
                    <Link
                      key={g.href}
                      className="m-n"
                      href={g.href}
                      aria-current={i === current ? 'page' : undefined}
                      aria-label={`${g.title}, ${g.category.toLowerCase()}`}
                      onPointerEnter={() => setAt(i)}
                      onFocus={() => setAt(i)}
                      style={{ color: i === shown ? 'var(--text)' : 'var(--body)' }}
                    >
                      <span className="t">{g.title}</span>
                      <span className="label" style={{ color: 'var(--body)', whiteSpace: 'nowrap' }}>{g.category.toUpperCase()}</span>
                    </Link>
                  ))}
                </div>
                <div className="m-pic">
                  {galleries.map((g, i) => (
                    <img key={g.href} src={g.thumb} alt="" draggable={false} style={{ objectPosition: g.pos, opacity: i === shown ? 1 : 0 }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Phones: a swipe row of covers. */}
            <div className="o-wide" style={{ flexDirection: 'column', gap: 14 }}>
              <div className="m-head">GALLERIES</div>
              <div className="m-wide" ref={wide}>
                {galleries.map((g, i) => (
                  <Link key={g.href} href={g.href} aria-current={i === current ? 'page' : undefined} aria-label={`${g.title}, ${g.category.toLowerCase()}`}>
                    <span className="m-ph">
                      <img loading="lazy" src={g.thumb} alt="" draggable={false} style={{ objectPosition: g.pos }} />
                    </span>
                    <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '10px 2px 0' }}>
                      <span style={{ fontSize: 13, lineHeight: '16px', fontWeight: 400, whiteSpace: 'nowrap' }}>{g.title.toUpperCase()}</span>
                      <span className="label" style={{ lineHeight: '16px', color: 'var(--body)', whiteSpace: 'nowrap' }}>{g.category.toUpperCase()}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="m-do">
              <a
                href={wa}
                target="_blank"
                rel="noopener"
                aria-label="Book a shoot on WhatsApp"
                style={{ flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 44, borderRadius: 999, background: 'var(--btn)', color: 'var(--btn-text)', fontSize: 12, fontWeight: 400, letterSpacing: 0.25 }}
              >
                <Roll>BOOK A SHOOT</Roll>
              </a>
              <Link
                href="/pricing"
                aria-current={path === '/pricing' ? 'page' : undefined}
                style={{ flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 44, padding: '0 24px', borderRadius: 999, background: 'var(--chip)', fontSize: 12, fontWeight: 400, letterSpacing: 0.25 }}
              >
                <Roll>PRICING</Roll>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
