'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'

const SHOWN = 4

// Four galleries, then a "More" button for the rest.
export function FooterGalleries({ galleries }: { galleries: { title: string; href: string }[] }) {
  const [all, setAll] = useState(false)
  const rest = useRef<HTMLDivElement>(null)
  const few = galleries.length > SHOWN && !all
  return (
    <nav className="fcell" aria-label="Galleries">
      <div className="fhead">GALLERIES</div>
      {galleries.slice(0, SHOWN).map((g) => (
        <Link key={g.href} className="flink flinkrow" href={g.href}>{g.title}</Link>
      ))}
      {all && (
        <div ref={rest} style={{ display: 'flex', flexDirection: 'column' }}>
          {galleries.slice(SHOWN).map((g) => (
            <Link key={g.href} className="flink flinkrow" href={g.href}>{g.title}</Link>
          ))}
        </div>
      )}
      {few && (
        <button
          type="button"
          className="flink flinkrow u"
          aria-label="Show more galleries"
          onClick={() => {
            setAll(true)
            requestAnimationFrame(() => rest.current?.querySelector('a')?.focus({ preventScroll: true }))
          }}
          style={{ border: 0, background: 'transparent', textAlign: 'left', cursor: 'pointer', alignSelf: 'flex-start' }}
        >
          More
        </button>
      )}
    </nav>
  )
}
