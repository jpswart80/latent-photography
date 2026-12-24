'use client'

import Link from 'next/link'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'

import { Roll } from './Roll'

export type ViewerPhoto = { full: string; alt: string; width: number; height: number; href?: string; hrefLabel?: string }

export type ViewerHandle = { open: (index: number, from?: HTMLElement | null) => void }

type Props = {
  photos: ViewerPhoto[]
  label: string
  /** Animate the photo out of, and back into, the tile it was opened from. */
  grow?: boolean
  /** Where photo i sits on the page now, so closing can fly back to it. */
  findOrigin?: (index: number) => HTMLElement | null
  onOpenChange?: (open: boolean) => void
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export const PhotoViewer = forwardRef<ViewerHandle, Props>(function PhotoViewer(
  { photos, label, grow = false, findOrigin, onOpenChange },
  ref,
) {
  const [shot, setShot] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const closer = useRef<HTMLButtonElement>(null)
  const from = useRef<HTMLElement | null>(null)
  const closing = useRef(false)
  const shotRef = useRef<number | null>(null)
  shotRef.current = shot

  // The tile's place, as a transform of the open photo.
  const fly = useCallback((el: HTMLElement, back: boolean) => {
    if (!grow || still() || !box.current || !img.current) return null
    const a = el.getBoundingClientRect()
    const b = img.current.getBoundingClientRect()
    if (!a.width || !b.width) return null
    const small = {
      transform: `translate(${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px, ${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px) scale(${(a.width / b.width).toFixed(4)}, ${(a.height / b.height).toFixed(4)})`,
    }
    const full = { transform: 'none' }
    const bg = getComputedStyle(box.current).backgroundColor
    const clear = bg.replace(/^rgb\((.*)\)$/, 'rgba($1, 0)')
    const timing: KeyframeAnimationOptions = { duration: back ? 420 : 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: back ? 'forwards' : 'none' }
    const dir = <T,>(x: T, y: T) => (back ? [y, x] : [x, y])
    el.style.opacity = '0'
    const bars = [box.current.firstElementChild, box.current.lastElementChild].map((x) => (x as HTMLElement).animate(dir({ opacity: 0 }, { opacity: 1 }), timing))
    const fade = box.current.animate(dir({ backgroundColor: clear }, { backgroundColor: bg }), timing)
    const move = img.current.animate(dir(small, full), timing)
    return { move, all: [...bars, fade, move] }
  }, [grow])

  useImperativeHandle(ref, () => ({
    open: (index, el) => {
      if (shotRef.current !== null) return
      from.current = el ?? (document.activeElement as HTMLElement)
      setShot(index)
      onOpenChange?.(true)
    },
  }))

  // After opening: focus Close, grow out of the tile.
  const opened = useRef(false)
  useEffect(() => {
    if (shot === null) { opened.current = false; return }
    if (opened.current) return
    opened.current = true
    closer.current?.focus({ preventScroll: true })
    if (from.current) fly(from.current, false)
  }, [shot, fly])

  // Fetch the photos either side, so the next one is ready.
  useEffect(() => {
    if (shot === null) return
    const c = photos.length
    ;[1, c - 1].forEach((n) => {
      const i = new Image()
      i.src = photos[(shot + n) % c].full
    })
  }, [shot, photos])

  const shut = useCallback(() => {
    const n = shotRef.current
    if (n === null || closing.current) return
    const back = from.current
    const target = (findOrigin && findOrigin(n)) || (grow ? null : back)
    const done = () => {
      closing.current = false
      setShot(null)
      onOpenChange?.(false)
      if (target) target.style.opacity = ''
      if (back) back.style.opacity = ''
      back?.focus({ preventScroll: true })
    }
    if (back && target !== back) back.style.opacity = ''
    const g = target ? fly(target, true) : null
    if (g) {
      closing.current = true
      g.all.forEach((a) => { a.startTime = document.timeline.currentTime })
      g.move.onfinish = () => { done(); requestAnimationFrame(() => g.all.forEach((a) => a.cancel())) }
      return
    }
    if (!grow || still() || !box.current) { done(); return }
    closing.current = true
    const f = box.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' })
    f.onfinish = () => { done(); requestAnimationFrame(() => f.cancel()) }
  }, [findOrigin, fly, grow, onOpenChange])

  const step = useCallback((n: number) => {
    if (closing.current) return
    setShot((s) => (s === null ? s : (s + n + photos.length) % photos.length))
  }, [photos.length])

  // Keys, wheel and swipes while open.
  useEffect(() => {
    const el = box.current
    if (shot === null || !el) return
    let tx: number | null = null
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); shut() }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
      else if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) e.preventDefault()
      else if (e.key === 'Tab') {
        const all = [...el.querySelectorAll<HTMLElement>('button, a')]
        const i = all.indexOf(document.activeElement as HTMLElement)
        e.preventDefault()
        all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus()
      }
    }
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey) e.preventDefault() }
    const ts = (e: TouchEvent) => { tx = e.touches.length === 1 ? e.touches[0].clientX : null }
    const tm = (e: TouchEvent) => { if (e.touches.length === 1 && e.cancelable) e.preventDefault() }
    const te = (e: TouchEvent) => {
      if (tx == null) return
      const d = e.changedTouches[0].clientX - tx
      tx = null
      if (Math.abs(d) > 50) step(d < 0 ? 1 : -1)
    }
    el.addEventListener('keydown', key)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('touchstart', ts, { passive: true })
    el.addEventListener('touchmove', tm, { passive: false })
    el.addEventListener('touchend', te)
    return () => {
      el.removeEventListener('keydown', key)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('touchstart', ts)
      el.removeEventListener('touchmove', tm)
      el.removeEventListener('touchend', te)
    }
  }, [shot, shut, step])

  if (shot === null) return null
  const p = photos[shot]
  const back = (e: React.MouseEvent) => { if (e.target === e.currentTarget) shut() }

  return (
    <div ref={box} className="viewer" role="dialog" aria-modal="true" aria-label={label} onClick={back}>
      <div className="viewer-bar">
        <div aria-live="polite" style={{ color: 'var(--body)', fontVariantNumeric: 'tabular-nums' }}>
          {shot + 1} / {photos.length}
        </div>
        <button ref={closer} type="button" className="textbtn" onClick={shut}><Roll>CLOSE</Roll></button>
      </div>
      <div className="viewer-plate" onClick={back}>
        <img
          ref={img}
          key={p.full}
          src={p.full}
          alt={p.alt}
          draggable={false}
          decoding="async"
          style={{ ['--r' as string]: (p.width / p.height).toFixed(4) }}
        />
      </div>
      <div className="viewer-foot">
        <button type="button" className="textbtn" onClick={() => step(-1)} style={{ justifySelf: 'start' }}><Roll>PREVIOUS</Roll></button>
        {p.href ? (
          <Link href={p.href} className="flink" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, fontSize: 13, fontWeight: 400, color: 'var(--body)' }}>
            {p.hrefLabel}
          </Link>
        ) : <span />}
        <button type="button" className="textbtn" onClick={() => step(1)} style={{ justifySelf: 'end' }}><Roll>NEXT</Roll></button>
      </div>
    </div>
  )
})
