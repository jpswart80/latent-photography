'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { Wordmark, WaveMark } from './Logo'
import { PhotoViewer, type ViewerHandle, type ViewerPhoto } from './PhotoViewer'
import { Roll } from './Roll'

export type HeroPhoto = ViewerPhoto & { thumb: string; pos: string }

type Props = {
  photos: HeroPhoto[]
  heading: string
  line?: string | null
  whatsapp: string
}

// Where each print sits in the tunnel (x, y as a share of the screen). From the design canvas.
const SPOTS: [number, number][] = [
  [0.526, 0.192], [-0.871, 0.361], [0.299, -0.64], [0.327, 1.039], [-0.738, -0.427], [0.601, -0.133],
  [-0.574, 0.818], [-0.099, -0.756], [0.877, 0.737], [-0.908, 0.038], [0.476, -0.474], [-0.048, 1.054],
  [-0.525, -0.628], [0.576, 0.077], [-0.791, 0.552], [0.159, -0.71], [0.553, 0.963], [-0.833, -0.265],
  [0.578, -0.268], [-0.393, 0.942], [-0.266, -0.737], [1.033, 0.542], [-0.899, 0.238], [0.374, -0.583],
  [0.183, 1.061], [-0.664, -0.513], [0.601, -0.05], [-0.669, 0.724], [0.003, -0.749], [0.762, 0.838],
  [-0.892, -0.082], [0.524, -0.399], [-0.185, 1.025], [-0.429, -0.681], [0.548, 0.15], [-0.846, 0.435],
]
const STEP = 165
const LEN = SPOTS.length * STEP
const ENTER = 1.7

const ramp = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// One line of the wave mark, mid-ripple (p from 0 to 1).
function waveLine(i: number, p: number) {
  const q = 1 - Math.pow(1 - p, 1.8)
  const turn = q * q * (3 - 2 * q) * Math.PI * 2
  const amp = 1.5 * (1 + (0.9 - 0.125 * i) * Math.sin(Math.PI * q))
  const mid = 4.6 + i * 5.7
  const half = (0.8 + i * 0.46) / 2
  const edge = (dy: number) => {
    const y = (x: number) => mid + dy + amp * Math.sin(((x - 24) / 16) * Math.PI + 0.6 * i - turn)
    const end = (out: number) => {
      let a = 24, b = out
      for (let k = 0; k < 14; k++) {
        const m = (a + b) / 2
        if (Math.hypot(m - 24, y(m) - 24) < 24) a = m
        else b = m
      }
      return a
    }
    const l = end(0), r = end(48), n = 40, pts: string[] = []
    for (let k = 0; k <= n; k++) {
      const x = l + ((r - l) * k) / n
      pts.push(`${x.toFixed(2)} ${y(x).toFixed(2)}`)
    }
    return pts
  }
  const a = edge(-half), arc = 'A24 24 0 0 1 '
  if (i === 7) return `M${a.join('L')}${arc}${a[0]}Z`
  const b = edge(half).reverse()
  return `M${a.join('L')}${arc}${b.join('L')}${arc}${a[0]}Z`
}

export function Hero({ photos, heading, line, whatsapp }: Props) {
  const n = photos.length
  // With fewer photos than spots, the spare spots repeat a photo from half the set away,
  // so a repeat never lands near its first appearance (the tunnel loops end to start).
  const tiles = SPOTS.map(([u, v], i) => ({ u, v, z: i * STEP, shot: i < n ? i : (i + Math.floor(n / 2)) % n }))
  const wa = `https://wa.me/${whatsapp.replace(/\D/g, '')}`

  // live: the full flight. false: reduced motion, a still arrangement. null: not measured yet.
  const [live, setLive] = useState<boolean | null>(null)
  const [vp, setVp] = useState({ vw: 1440, vh: 900 })
  const [phase, setPhase] = useState<'load' | 'done'>('load')
  const [paused, setPaused] = useState(false)

  const wrap = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const wave = useRef<SVGSVGElement>(null)
  const rest = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLDivElement>(null)
  const hint = useRef<HTMLDivElement>(null)
  const motion = useRef<HTMLButtonElement>(null)
  const tag = useRef<HTMLDivElement>(null)
  const load = useRef<HTMLDivElement>(null)
  const print = useRef<HTMLDivElement>(null)
  const deck = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLDivElement>(null)
  const viewer = useRef<ViewerHandle>(null)

  // Everything the animation loop reads lives here, outside React state.
  const k = useRef({
    s: 0, mx: 0, my: 0, ox: 0, oy: 0, cam: -420, pace: 1, last: 0, born: 0, travel: 0,
    over: null as HTMLElement | null, held: null as { el: HTMLElement; t: number } | null, from: null as HTMLElement | null,
    open: false, paused: false, waved: false, waveAt: 0, lines: null as { el: SVGPathElement; d: string }[] | null,
    vw: 1440, vh: 900, raf: 0, armed: false,
  })
  k.current.paused = paused

  // ---- Measure: viewport size and whether to animate at all.
  useLayoutEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const measure = () => {
      const vw = document.documentElement.clientWidth
      const vh = innerHeight
      // Phone toolbars change the height as you scroll; ignore small changes so the tunnel does not jump.
      if (vw === k.current.vw && Math.abs(vh - k.current.vh) < 150 && live !== null && live === !mq.matches) return
      k.current.vw = vw
      k.current.vh = vh
      setVp({ vw, vh })
      setLive(!mq.matches && vh <= 2000)
    }
    measure()
    addEventListener('resize', measure)
    mq.addEventListener('change', measure)
    return () => {
      removeEventListener('resize', measure)
      mq.removeEventListener('change', measure)
    }
  }, [live])

  // ---- Wave mark: its lines ripple once each time it comes into view.
  const calm = useCallback(() => {
    const c = k.current
    if (c.waveAt && c.lines) c.lines.forEach((l) => l.el.setAttribute('d', l.d))
    c.waveAt = 0
  }, [])
  const ripple = useCallback((now: number, shown: number, want: number) => {
    const c = k.current
    if (shown < 0.05 || want > 2.3) { calm(); c.waved = false; return }
    if (!c.waved && shown > 0.3 && want < 1.9) { c.waved = true; if (!c.paused) c.waveAt = now }
    if (!c.waveAt || !wave.current) return
    const t = (now - c.waveAt) / 1000
    if (t > 2.8) { calm(); return }
    c.lines ||= [...wave.current.querySelectorAll('path')].map((el) => ({ el, d: el.getAttribute('d') || '' }))
    c.lines.forEach(({ el }, i) => el.setAttribute('d', waveLine(i, Math.max(0, Math.min(1, (t - i * 0.03) / 2.5)))))
  }, [calm])

  // ---- Place every print for one moment of the flight.
  const place = useCallback((o: { cam: number; fly: number; open: number; far: number; ox: number; oy: number; vw: number; vh: number }) => {
    const sc = scene.current
    if (!sc) return
    const size = Math.max(0.62, Math.min(1.35, Math.max(o.vw / 1440, o.vh / 1100)))
    sc.style.transform = `rotateX(${(-o.oy * 12 * o.open).toFixed(2)}deg) rotateY(${(o.ox * 14 * o.open).toFixed(2)}deg)`
    ;[...sc.children].forEach((node, i) => {
      const el = node as HTMLElement
      const t = tiles[i]
      const d = (((t.z - o.cam - o.fly) % LEN) + LEN) % LEN
      const real = Math.max(d, 60)
      const depth = i === 0 ? 1200 + (real - 1200) * o.open : 1260 + (real - 1260) * o.open
      const kk = 900 / depth
      const shift = 260 * o.open
      const x = (t.u * o.vw * 0.62 * o.open - o.ox * shift) * kk
      const y = (t.v * o.vh * 0.74 * o.open - o.oy * shift) * kk
      let a = (1 - ramp(o.far * 0.62, o.far, d)) * ramp(150, 330, d)
      a = i === 0 ? 1 + (a - 1) * o.open : a * ramp(0, 0.25, o.open)
      const m = 200 * kk * size
      const seen = a > 0.01 && Math.abs(x) - m < o.vw * 0.62 && Math.abs(y) - m * 1.5 < o.vh * 0.62
      el.style.visibility = seen ? 'visible' : 'hidden'
      if (!seen) return
      el.style.opacity = a.toFixed(3)
      el.style.zIndex = String(Math.round(9000 - depth))
      el.style.pointerEvents = a > 0.12 ? 'auto' : 'none'
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0px) scale(${(kk * size).toFixed(4)})`
    })
  }, [tiles])

  // ---- The loop.
  const frame = useCallback((now: number) => {
    const c = k.current
    c.raf = requestAnimationFrame(frame)
    // The prints hold still behind an open photo, so it can fly back to its place.
    if (c.open || !wrap.current || !intro.current || !pill.current || !hint.current || !wall.current) { c.last = 0; return }
    const dt = Math.min(0.05, c.last ? (now - c.last) / 1000 : 0.016)
    c.last = now
    const { vw, vh } = c
    const top = wrap.current.getBoundingClientRect().top
    const want = Math.max(0, -top / vh)
    c.s += (Math.min(1.8, want) - c.s) * (1 - Math.exp(-dt * 9))
    const s = c.s
    const shown = ramp(0.95, 1.3, s)
    const age = c.born ? (now - c.born) / 1000 : 0
    const here = ramp(ENTER, ENTER + 0.6, age)

    intro.current.style.opacity = String(shown)
    intro.current.style.visibility = shown > 0.01 ? 'visible' : 'hidden'
    intro.current.style.transform = `scale(${(0.6 + 0.4 * shown).toFixed(4)})`
    ripple(now, shown, want)
    pill.current.style.transform = `translate(-50%, calc(-50% + ${(ramp(0.08, 1.3, s) * c.travel).toFixed(1)}px))`
    pill.current.style.opacity = String(here)
    pill.current.style.visibility = here > 0.01 ? 'visible' : 'hidden'
    hint.current.style.opacity = String(here * (1 - ramp(0.1, 0.3, s)))
    const m = here * (1 - ramp(0.4, 0.6, s))
    if (motion.current) { motion.current.style.opacity = String(m); motion.current.style.visibility = m > 0.01 ? 'visible' : 'hidden' }
    if (Math.abs(Math.min(1.8, want) - s) > 0.01 && c.over) { c.over = null; if (tag.current) tag.current.style.opacity = '0' }

    // Past the end of the flight only the intro is left.
    const gone = s >= 1.36 && want > 1.4
    wall.current.style.visibility = gone ? 'hidden' : 'visible'
    if (gone) return

    const ease = 1 - Math.exp(-dt * 3.4)
    c.ox += (c.mx - c.ox) * ease
    c.oy += (c.my - c.oy) * ease
    c.pace += ((c.over ? 0.12 : 1) - c.pace) * ease
    // One print first; then the rest burst out from behind it.
    const open = c.born ? 1 - Math.pow(1 - Math.min(1, Math.max(0, (age - 0.85) / 1.9)), 4) : 0
    if (!c.paused && open > 0) c.cam += 110 * c.pace * open * dt
    // Scrolling flies forward; the far end empties.
    const fly = 5200 * Math.pow(Math.min(1.36, s), 1.35)
    const far = 5600 - 5480 * ramp(0.35, 1.2, s)
    place({ cam: c.cam, fly, open, far, ox: c.ox, oy: c.oy, vw, vh })
  }, [place, ripple])

  // ---- The loader: prints flick past while the photos load, then the sheet lifts.
  const lift = useCallback(() => {
    const c = k.current
    c.born = performance.now()
    if (!print.current || !load.current) { setPhase('done'); return }
    const ease = 'cubic-bezier(0.76, 0, 0.24, 1)'
    print.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' })
    print.current.animate([{ transform: 'translate(-50%, -50%)' }, { transform: 'translate(-50%, -50%) scale(0.94)' }], { duration: 900, easing: ease, fill: 'forwards' })
    load.current.style.pointerEvents = 'none'
    load.current.animate([{ transform: 'none' }, { transform: 'translateY(-101%)' }], { duration: 900, easing: ease, fill: 'forwards' }).onfinish = () => setPhase('done')
  }, [])

  const arm = useCallback(() => {
    const c = k.current
    if (c.armed || !wrap.current) return
    c.armed = true
    // Arriving already scrolled down (a reload, a back button): no loader.
    if (wrap.current.getBoundingClientRect().top < -c.vh * 0.5 || !deck.current || !load.current || !stage.current) {
      c.born = performance.now() - 9000
      setPhase('done')
      return
    }
    const cuts = [...deck.current.children] as HTMLElement[]
    const all = [...stage.current.querySelectorAll('img'), ...deck.current.querySelectorAll('img')]
    let ready = 0, p = 0, at = 0
    const t0 = performance.now()
    const up = () => { ready++ }
    all.forEach((i) => { if (i.complete) ready++; else { i.addEventListener('load', up, { once: true }); i.addEventListener('error', up, { once: true }) } })
    const hold = (e: Event) => e.preventDefault()
    load.current.addEventListener('wheel', hold, { passive: false })
    load.current.addEventListener('touchmove', hold, { passive: false })
    let raf = 0
    const tick = (now: number) => {
      const t = now - t0
      p = Math.max(p, Math.min(1, t / 1700, t > 5000 ? 1 : ready / all.length))
      const shown = Math.min(cuts.length - 1, Math.floor(p * cuts.length))
      cuts.forEach((el, i) => { el.style.visibility = i === shown ? 'visible' : 'hidden' })
      if (count.current) count.current.textContent = String(Math.round(p * 100)).padStart(3, '0')
      if (p >= 1) { at = at || now; if (now - at > 240) { lift(); return } }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const skip = () => { if (c.born) return; cancelAnimationFrame(raf); lift() }
    load.current.addEventListener('click', skip, { once: true })
  }, [lift])

  // ---- Start, stop and re-measure.
  useEffect(() => {
    const c = k.current
    if (live === null) return
    if (live) {
      // How far the pill travels: from mid-screen down to its place under the intro.
      if (rest.current && stage.current && intro.current) {
        const t = intro.current.style.transform
        intro.current.style.transform = ''
        const h = (rest.current.firstElementChild as HTMLElement).offsetHeight
        const top = stage.current.getBoundingClientRect().top + vp.vh / 2
        c.travel = rest.current.getBoundingClientRect().bottom - h / 2 - top
        intro.current.style.transform = t
      }
      arm()
      if (!c.raf) { c.last = 0; c.raf = requestAnimationFrame(frame) }
    } else {
      cancelAnimationFrame(c.raf)
      c.raf = 0
      calm()
      setPhase('done')
      const wallH = vp.vw < 700 ? 640 : 900
      place({ cam: -420, fly: 0, open: 1, far: 5600, ox: 0, oy: 0, vw: vp.vw, vh: wallH })
      ;[intro.current, pill.current, hint.current, motion.current, wall.current].forEach((el) => {
        if (el) { el.style.opacity = ''; el.style.visibility = ''; el.style.transform = '' }
      })
    }
    return () => { cancelAnimationFrame(c.raf); c.raf = 0 }
  }, [live, vp, arm, frame, place, calm])

  // ---- Pointer: tilt the scene, label the print under the cursor, open it on click.
  useEffect(() => {
    const st = stage.current
    if (!st) return
    const c = k.current
    const move = (e: PointerEvent) => {
      if (!live || c.open || e.pointerType !== 'mouse') return
      const b = st.getBoundingClientRect()
      const x = e.clientX - b.left, y = e.clientY - b.top
      c.mx = x / b.width - 0.5
      c.my = y / b.height - 0.5
      const hit = (e.target as HTMLElement).closest?.('[data-tile]') as HTMLElement | null
      c.over = hit
      if (tag.current) {
        tag.current.textContent = hit ? 'VIEW PHOTO' : ''
        tag.current.style.opacity = hit ? '1' : '0'
        tag.current.style.transform = `translate(${x + 14}px, ${y + 14}px)`
      }
    }
    const down = (e: PointerEvent) => {
      const on = e.button === 0 ? ((e.target as HTMLElement).closest?.('[data-shot]') as HTMLElement | null) : null
      c.held = on ? { el: on, t: performance.now() } : null
    }
    const leave = () => { c.mx = 0; c.my = 0; c.over = null; if (tag.current) tag.current.style.opacity = '0' }
    const drag = (e: DragEvent) => e.preventDefault()
    st.addEventListener('pointermove', move)
    st.addEventListener('pointerdown', down)
    st.addEventListener('pointerleave', leave)
    st.addEventListener('dragstart', drag)
    return () => {
      st.removeEventListener('pointermove', move)
      st.removeEventListener('pointerdown', down)
      st.removeEventListener('pointerleave', leave)
      st.removeEventListener('dragstart', drag)
    }
  }, [live])

  const pick = (e: React.MouseEvent) => {
    const c = k.current
    // A print can drift out from under the pointer mid-click, so the one that was pressed counts.
    const held = c.held && performance.now() - c.held.t < 700 ? c.held.el : null
    c.held = null
    const el = held || ((e.target as HTMLElement).closest?.('[data-shot]') as HTMLElement | null)
    if (!el || c.open) return
    c.from = el
    c.over = null
    if (tag.current) tag.current.style.opacity = '0'
    viewer.current?.open(Number(el.dataset.shot), el)
  }

  const findOrigin = useCallback((shot: number) => {
    const c = k.current
    if (!live || !scene.current) return null
    const home = [...scene.current.querySelectorAll<HTMLElement>(`[data-shot="${shot}"]`)]
    if (c.from && home.includes(c.from)) return c.from
    return home.find((el) => {
      const r = el.getBoundingClientRect()
      return el.style.visibility !== 'hidden' && Number(el.style.opacity) > 0.12 && r.right > 0 && r.left < c.vw && r.bottom > 0 && r.top < c.vh
    }) ?? null
  }, [live])

  const still = live === false
  const vh = vp.vh
  const wallH = still ? (vp.vw < 700 ? 640 : 900) : vh
  const loaderOn = live !== false && phase !== 'done'

  return (
    <>
      <PhotoViewer
        ref={viewer}
        photos={photos}
        label="Photo viewer"
        grow={!still}
        findOrigin={findOrigin}
        onOpenChange={(o) => { k.current.open = o }}
      />

      {loaderOn && (
        <div className="hero-loader" style={{ position: 'sticky', top: 0, height: 0, zIndex: 60, margin: '0 -6px' }}>
          <div
            ref={load}
            aria-hidden="true"
            style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '100lvh', overflow: 'hidden', background: '#121415', color: '#ffffff', cursor: 'pointer' }}
          >
            <div
              ref={print}
              style={{ position: 'absolute', left: '50%', top: '50%', width: 'min(200px, 46vw)', aspectRatio: '4 / 5', padding: 8, transform: 'translate(-50%, -50%)', background: '#ffffff', boxShadow: '0 20px 40px rgba(0,0,0,0.35)' }}
            >
              <div ref={deck} style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#d9d9d6' }}>
                {photos.slice(0, 10).map((p, i) => (
                  <img key={i} src={p.thumb} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos, visibility: i === 0 ? 'visible' : 'hidden' }} />
                ))}
              </div>
            </div>
            <div style={{ position: 'absolute', left: 'clamp(20px, 2.78vw, 40px)', right: 'clamp(20px, 2.78vw, 40px)', bottom: 'clamp(20px, 2.78vw, 40px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <Wordmark label={null} />
              <div ref={count} style={{ fontSize: 15, lineHeight: 1, letterSpacing: 0.25, fontVariantNumeric: 'tabular-nums' }}>000</div>
            </div>
          </div>
        </div>
      )}

      <section data-hero aria-label="Introduction" ref={wrap} style={{ position: 'relative', height: still ? wallH + 660 : `${Math.round(vh * 3.2)}px`, margin: '0 -6px' }}>
        <div ref={stage} style={{ position: 'sticky', top: 0, height: still ? wallH + 660 : vh, overflow: 'hidden', background: 'var(--bg)', touchAction: 'pan-y' }}>
          <div ref={wall} onClick={pick} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: wallH, overflow: 'hidden', perspective: 1100 }}>
            <div ref={scene} style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0 }}>
              {tiles.map((t, i) => {
                const p = photos[t.shot]
                return (
                  <button
                    key={i}
                    type="button"
                    className="wall-link"
                    draggable={false}
                    tabIndex={-1}
                    aria-label={`View photo: ${p.alt}`}
                    data-tile=""
                    data-shot={t.shot}
                    style={{ padding: 0, border: 0, cursor: 'pointer', position: 'absolute', left: -130, top: -195, display: 'block', width: 260, height: 390, borderRadius: 6, overflow: 'hidden', background: 'var(--cell)', visibility: i === 0 ? 'visible' : 'hidden', transform: 'scale(0.75)' }}
                  >
                    <img src={p.thumb} alt="" draggable={false} decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos }} />
                  </button>
                )
              })}
            </div>
          </div>

          <div
            ref={intro}
            style={{ position: 'absolute', left: 0, right: 0, top: still ? wallH : 0, height: still ? 660 : vh, padding: '0 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28, textAlign: 'center', opacity: still ? 1 : 0, pointerEvents: still ? 'auto' : 'none' }}
          >
            <WaveMark ref={wave} />
            <h1 style={{ margin: 0, maxWidth: 340, fontSize: 22, lineHeight: 1.25, fontWeight: 300, textWrap: 'balance' }}>{heading}</h1>
            {line && (
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, letterSpacing: 0.2, maxWidth: 360, color: 'var(--body)', textWrap: 'balance' }}>{line}</p>
            )}
            <div ref={rest} style={{ paddingTop: 36, visibility: still ? 'inherit' : 'hidden' }}>
              <a href={wa} target="_blank" rel="noopener" aria-label="Book a shoot on WhatsApp" className="pill" tabIndex={still ? 0 : -1}>
                <Roll>BOOK A SHOOT</Roll>
              </a>
            </div>
          </div>

          {!still && (
            <div ref={pill} style={{ position: 'absolute', left: '50%', top: vh / 2, transform: 'translate(-50%, -50%)', opacity: 0, visibility: 'hidden' }}>
              <a href={wa} target="_blank" rel="noopener" aria-label="Book a shoot on WhatsApp" className="pill"><Roll>BOOK A SHOOT</Roll></a>
            </div>
          )}

          <div ref={hint} className="hero-hint" style={{ position: 'absolute', left: 0, right: 0, top: wallH - 68, display: 'flex', justifyContent: 'center', pointerEvents: 'none', opacity: still ? 1 : 0 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 44, padding: '0 20px 0 16px', borderRadius: 22, background: 'var(--nav)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', fontSize: 14, lineHeight: 1, letterSpacing: 0.2, whiteSpace: 'nowrap' }}>
              <svg aria-hidden="true" width="16" height="24" viewBox="0 0 16 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" style={{ flex: 'none', display: 'block' }}>
                <rect x="1" y="1" width="14" height="22" rx="7" />
                <path className="wheel" strokeWidth="2" d="M8 6v3" />
              </svg>
              <span>Scroll to see more</span>
            </div>
          </div>

          {!still && (
            <button
              ref={motion}
              type="button"
              className="textbtn hero-motion"
              aria-pressed={paused}
              aria-label={paused ? 'Play motion' : 'Pause motion'}
              onClick={() => setPaused(!paused)}
              style={{ position: 'absolute', right: 'var(--pad-x)', top: vh - (vp.vw < 700 ? 68 : 62), opacity: 0, visibility: 'hidden', fontSize: 12, letterSpacing: 0.25 }}
            >
              <span className="hero-motion-text"><Roll>{paused ? 'PLAY MOTION' : 'PAUSE MOTION'}</Roll></span>
              <svg className="hero-motion-icon" aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                {paused ? <path d="M3.5 1.8v10.4L12 7z" /> : <><rect x="3" y="2" width="2.6" height="10" rx="0.6" /><rect x="8.4" y="2" width="2.6" height="10" rx="0.6" /></>}
              </svg>
            </button>
          )}

          <div ref={tag} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, padding: '6px 10px', borderRadius: 12, background: 'var(--btn)', color: 'var(--btn-text)', fontSize: 11, lineHeight: '12px', fontWeight: 400, whiteSpace: 'nowrap', opacity: 0, pointerEvents: 'none', transition: 'opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1)' }} />
        </div>
      </section>
    </>
  )
}
