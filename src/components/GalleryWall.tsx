'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'

import type { GalleryPhoto } from '@/lib/content'

import { PhotoViewer, type ViewerHandle } from './PhotoViewer'
import { Roll } from './Roll'

type Props = {
  title: string
  category: string
  photos: GalleryPhoto[]
  prev: { title: string; href: string }
  next: { title: string; href: string }
}

const MAX = 6

// Each photo goes into the shortest column. Columns within a third of a photo's
// height count as level, so each new row starts on the left.
function layout(shapes: number[], n: number) {
  const full = Array(n).fill(0), gaps = Array(n).fill(0)
  const w = `(100cqw - ${(n - 1) * 6}px) / ${n}`
  const size = (r: number, g: number) => `calc(${w} * ${+r.toFixed(4)} + ${g * 6}px)`
  const at = shapes.map((r) => {
    const c = full.findIndex((f) => f <= Math.min(...full) + 0.34)
    const cell = { left: `calc((${w} + 6px) * ${c})`, top: size(full[c], gaps[c]), width: `calc(${w})`, height: size(r, 0) }
    full[c] += r
    gaps[c] += 1
    return cell
  })
  const last = full.indexOf(Math.max(...full))
  return { at, height: size(full[last], gaps[last] - 1) }
}

// How many photos fit in a row: never fewer than 2, never more than the gallery has.
const fitFor = (vw: number) => (vw < 700 ? 4 : vw < 1100 ? 5 : 6)

export function GalleryWall({ title, category, photos, prev, next }: Props) {
  const top = Math.max(2, Math.min(MAX, photos.length))
  const layouts = Array.from({ length: top - 1 }, (_, i) => [i + 2, layout(photos.map((p) => p.shape), i + 2)] as const)

  // Every column count is laid out up front as CSS variables; data-n picks one.
  const wallVars: Record<string, string> = {}
  layouts.forEach(([n, l]) => { wallVars[`--H${n}`] = l.height })
  const cellVars = photos.map((_, i) => {
    const v: Record<string, string> = {}
    layouts.forEach(([n, l]) => {
      v[`--l${n}`] = l.at[i].left
      v[`--t${n}`] = l.at[i].top
      v[`--w${n}`] = l.at[i].width
      v[`--h${n}`] = l.at[i].height
    })
    return v
  })

  const [vw, setVw] = useState<number | null>(null)
  const [across, setAcross] = useState<number | null>(null)
  const [state, setState] = useState({ rest: false, clear: false, away: false })
  const gal = useRef<HTMLElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const viewer = useRef<ViewerHandle>(null)
  const jumped = useRef(false)

  const most = vw === null ? top : Math.max(2, Math.min(fitFor(vw), photos.length))
  const n = across === null ? null : Math.max(2, Math.min(across, most))

  useEffect(() => {
    const m = () => setVw(document.documentElement.clientWidth)
    m()
    addEventListener('resize', m)
    return () => removeEventListener('resize', m)
  }, [])

  const onScroll = useCallback(() => {
    const g = gal.current, d = dock.current
    if (!g) return
    const vh = innerHeight
    const left = g.getBoundingClientRect().bottom
    const tall = document.documentElement.scrollHeight <= vh + 8
    const away = !tall && left < vh * 0.35
    // The slider follows the bottom of the screen, then comes to rest below the last photo.
    const rest = !!d && !!d.offsetHeight && (tall || d.getBoundingClientRect().bottom < vh - parseFloat(getComputedStyle(d).bottom) - 1)
    const clear = !!d && !!d.offsetHeight && d.getBoundingClientRect().bottom - 40 >= left
    setState((s) => (s.rest === rest && s.clear === clear && s.away === away ? s : { rest, clear, away }))
  }, [])

  useEffect(() => {
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(onScroll)
    ro.observe(document.body)
    return () => { removeEventListener('scroll', onScroll); ro.disconnect() }
  }, [onScroll])

  const change = (value: number) => {
    const current = n ?? (vw !== null && vw < 700 ? 2 : Math.min(3, most))
    if (value === current || !gal.current) return
    const cells = [...gal.current.querySelectorAll<HTMLElement>('.shot')]
    const was = cells.map((c) => c.getBoundingClientRect())
    const mid = innerHeight / 2
    // Keep the photo in the middle of the screen in view, unless the visitor is still at the top.
    let keep = -1
    if (scrollY > 120) was.forEach((r, i) => {
      const d = Math.abs(r.top + r.height / 2 - mid)
      if (keep < 0 || d < Math.abs(was[keep].top + was[keep].height / 2 - mid)) keep = i
    })
    setAcross(value)
    requestAnimationFrame(() => {
      cells.forEach((c) => c.getAnimations().forEach((a) => a.id === 'wall' && a.cancel()))
      if (keep >= 0) {
        const r = cells[keep].getBoundingClientRect()
        scrollBy(0, r.top + r.height / 2 - was[keep].top - was[keep].height / 2)
      }
      jumped.current = true
      onScroll()
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      cells.forEach((c, i) => {
        const a = was[i], b = c.getBoundingClientRect()
        const move = c.animate(
          [
            { transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` },
            { transformOrigin: '0 0', transform: 'none' },
          ],
          { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        )
        move.id = 'wall'
      })
    })
  }

  const shown = n ?? (vw !== null && vw < 700 ? 2 : Math.min(3, most))
  const gap = most > 2 ? Math.min(60, 121 / (most - 2)) : 0

  return (
    <>
      <div className="sides" data-away={state.away ? 'yes' : 'no'}>
        <div className="sides-in">
          <h1 className="side">{title}</h1>
          <div className="side"><span>{category}</span></div>
        </div>
      </div>

      <section ref={gal} className="gallery" data-gallery aria-label={`${title}, photos`}>
        <div className="wall" data-n={n ?? 'auto'} style={{ position: 'relative', ...(wallVars as CSSProperties) }}>
          {photos.map((p, i) => (
            <button
              key={p.id + i}
              type="button"
              className="shot"
              aria-label={`Open photo ${i + 1} of ${photos.length}: ${p.alt}`}
              onClick={(e) => viewer.current?.open(i, e.currentTarget)}
              style={cellVars[i] as CSSProperties}
            >
              <img
                src={p.src}
                srcSet={p.srcSet}
                sizes={`(max-width: 700px) 50vw, ${Math.ceil(100 / shown)}vw`}
                alt={p.alt}
                loading={i < 4 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                style={{ objectPosition: p.pos }}
              />
            </button>
          ))}
        </div>
      </section>

      <div ref={dock} className="dock" data-end={state.rest ? 'yes' : 'no'} data-clear={state.clear ? 'yes' : 'no'}>
        <Link className="arm prev glass" href={prev.href} aria-label={`Previous: ${prev.title}`}>
          <svg className="arw" aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d="M13.5 8h-11M6.5 4l-4 4 4 4" /></svg>
          <Roll>{prev.title.toUpperCase()}</Roll>
        </Link>
        {vw !== null && most > 2 && (
          <div className="dockbar glass">
            <span style={{ fontSize: 13, lineHeight: '14px', fontWeight: 400, letterSpacing: 0.25, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
              {shown} <span style={{ color: 'var(--body)' }}>IN A ROW</span>
            </span>
            <div style={{ position: 'relative', width: gap * (most - 2) + 11, height: 40 }}>
              {Array.from({ length: most - 1 }, (_, i) => (
                <span key={i} aria-hidden="true" style={{ position: 'absolute', left: 5 + i * gap, top: 16, width: 1, height: 8, background: 'currentColor', opacity: 0.5 }} />
              ))}
              <span className="knob" aria-hidden="true" style={{ transform: `translateX(${gap * (shown - 2)}px)` }} />
              <input
                className="rng"
                type="range"
                min={2}
                max={most}
                step={1}
                value={shown}
                onChange={(e) => change(Number(e.target.value))}
                aria-label="Photos in a row"
                aria-valuetext={`${shown} photos in a row`}
              />
            </div>
          </div>
        )}
        <Link className="arm next glass" href={next.href} aria-label={`Next: ${next.title}`}>
          <Roll>{next.title.toUpperCase()}</Roll>
          <svg className="arw" aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 8h11M9.5 4l4 4-4 4" /></svg>
        </Link>
      </div>

      <PhotoViewer ref={viewer} photos={photos} label={`${title}, photo viewer`} />
    </>
  )
}
