import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gallery } from '../lib/photos.js'
import { shared } from '../lib/router.js'
import Photo from './Photo.jsx'

const PER_PROJECT = 4
const STEP = 620 // distance between one photo and the next
const SPAN = STEP * PER_PROJECT
const LENGTH = SPAN * gallery.length // the space loops after this
const FOCAL = 900 // distance at which a photo is drawn at its base size
const VIEWING = FOCAL * 1.2
const NEAR = 170
const FAR = 4300

// Where photos sit around the flight path, in half-viewports from the centre.
const PLACES = [[-0.5, -0.12], [0.6, 0.2], [-0.72, 0.42], [0.4, -0.48], [-0.34, 0.5], [0.74, -0.14], [-0.66, -0.4], [0.5, 0.46]]

const mod = (n, m) => ((n % m) + m) % m
const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi)
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

const items = gallery.flatMap((project, p) =>
  project.photos.slice(0, PER_PROJECT).map((photo, i) => ({
    photo, project, z: p * SPAN + i * STEP, place: PLACES[(p * PER_PROJECT + i) % PLACES.length],
  })),
)

// Kept outside React so coming back from a project lands where you left.
const camera = { x: 0, y: 0, z: -VIEWING - 1500 }
const target = { x: 0, y: 0, z: -VIEWING }

const aim = (z) => {
  const delta = mod(z - VIEWING - target.z + LENGTH / 2, LENGTH) - LENGTH / 2
  target.z += delta
}

export default function Space() {
  const stage = useRef(null)
  const nodes = useRef([])
  const wake = useRef(() => {})
  const dragged = useRef(false)
  const [current, setCurrent] = useState(0)

  useLayoutEffect(() => {
    const el = stage.current
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let view = { w: 0, h: 0, base: 0 }
    let frame = 0
    let last = 0
    let pan = 0
    let pointer = { x: 0, y: 0 }
    let drag = null

    if (shared.id) {
      const item = items.find((it) => it.photo.id === shared.id)
      if (item) { aim(item.z); camera.z = target.z }
    }
    if (calm) Object.assign(camera, target)

    const draw = (tilt) => {
      items.forEach((item, i) => {
        const node = nodes.current[i]
        const d = mod(item.z - camera.z - NEAR, LENGTH) + NEAR
        if (d > FAR) { node.style.visibility = 'hidden'; return }
        const s = FOCAL / d
        const x = (item.place[0] * view.w * 0.5 - camera.x) * s
        const y = (item.place[1] * view.h * 0.5 - camera.y) * s
        const fade = (1 - smooth(FAR * 0.5, FAR, d)) * smooth(NEAR + 170, NEAR + 590, d)
        node.style.visibility = 'visible'
        node.style.opacity = fade.toFixed(3)
        node.style.zIndex = Math.round(FAR - d)
        node.style.pointerEvents = fade > 0.35 ? 'auto' : 'none'
        node.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)}) perspective(1100px) rotateY(${tilt.toFixed(2)}deg)`
        node.style.viewTransitionName = item.photo.id === shared.id ? 'photo' : ''
      })
      setCurrent(Math.floor(mod(camera.z + VIEWING + STEP * 0.6, LENGTH) / SPAN))
    }

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      target.x = pan + pointer.x * view.w * 0.14
      target.y = pointer.y * view.h * 0.12
      const ease = calm ? 1 : 1 - Math.exp(-dt * 4.2)
      const before = camera.x
      for (const axis of ['x', 'y', 'z']) camera[axis] += (target[axis] - camera[axis]) * ease
      const tilt = calm ? 0 : clamp((camera.x - before) * 0.7, -9, 9)
      draw(tilt)
      const rest = Math.abs(target.x - camera.x) + Math.abs(target.y - camera.y) + Math.abs(target.z - camera.z)
      frame = rest > 0.1 ? requestAnimationFrame(tick) : 0
    }
    const start = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    wake.current = start

    const resize = () => {
      view = { w: el.clientWidth, h: el.clientHeight }
      const area = Math.min(view.w * 0.36, view.h * 0.56, 560) * (view.w < 700 ? 1.45 : 1)
      items.forEach((item, i) => { nodes.current[i].style.width = `${area * Math.sqrt(item.photo.ratio)}px` })
      draw(0)
      start()
    }

    const onWheel = (e) => {
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 18 : 1
      target.z += clamp((e.deltaY + e.deltaX) * unit, -160, 160) * 2.4
      start()
    }
    const onDown = (e) => {
      if (e.button !== 0) return
      dragged.current = false
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, vy: 0, moved: 0 }
    }
    const onMove = (e) => {
      if (drag && e.pointerId === drag.id) {
        const dx = e.clientX - drag.x
        const dy = e.clientY - drag.y
        drag.moved += Math.abs(dx) + Math.abs(dy)
        if (drag.moved > 7 && !dragged.current) {
          dragged.current = true
          el.setPointerCapture(drag.id)
          el.dataset.dragging = ''
        }
        if (dragged.current) {
          pan = clamp(pan - dx * 1.2, -view.w * 0.45, view.w * 0.45)
          target.z -= dy * 4
          drag.vy = drag.vy * 0.6 - dy * 0.4
        }
        drag.x = e.clientX
        drag.y = e.clientY
      } else if (e.pointerType === 'mouse' && !calm) {
        pointer = { x: (e.clientX / view.w) * 2 - 1, y: (e.clientY / view.h) * 2 - 1 }
      }
      start()
    }
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      if (dragged.current) target.z += drag.vy * 45
      drag = null
      delete el.dataset.dragging
      start()
    }
    const onKey = (e) => {
      const by = { ArrowDown: STEP, ArrowUp: -STEP, PageDown: SPAN, PageUp: -SPAN }[e.key]
      if (!by) return
      e.preventDefault()
      target.z += by
      start()
    }

    resize()
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', resize)
    }
  }, [])

  useEffect(() => { document.title = 'Farfield' }, [])

  const open = (item) => {
    shared.id = item.photo.id
    nodes.current.forEach((node, i) => { node.style.viewTransitionName = items[i] === item ? 'photo' : '' })
    window.location.hash = `#/work/${item.project.slug}`
  }
  const openProject = (e) => {
    e.preventDefault()
    open(items.find((it) => it.project === gallery[current]))
  }
  const flyTo = (p) => { aim(p * SPAN); wake.current() }
  const project = gallery[current]

  return (
    <section ref={stage} className="space" aria-label="Photographs">
      <div className="space__origin">
        {items.map((item, i) => (
          <button key={item.photo.id} ref={(n) => { nodes.current[i] = n }} type="button" tabIndex={-1} className="space__photo" aria-label={`Open ${item.project.title}`} onClick={() => { if (!dragged.current) open(item) }}>
            <Photo photo={item.photo} />
          </button>
        ))}
      </div>
      <div className="space__foot">
        <div>
          <h1 key={project.slug}><a href={`#/work/${project.slug}`} onClick={openProject} draggable="false">{project.title}</a></h1>
          <p>Scroll to travel, drag to look around</p>
        </div>
        <nav aria-label="Projects">
          {gallery.map((g, i) => (
            <button key={g.slug} type="button" aria-current={i === current || undefined} aria-label={`Travel to ${g.title}`} onClick={() => flyTo(i)}><span>{g.title}</span><i /></button>
          ))}
        </nav>
      </div>
    </section>
  )
}
