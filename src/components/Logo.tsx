import type { CSSProperties, Ref } from 'react'

import { WAVE_LINES, WORDMARK_LINES } from './marks'

/** The LATENT wordmark. */
export function Wordmark({ style, label = 'Latent Photography' }: { style?: CSSProperties; label?: string | null }) {
  return (
    <svg
      role={label ? 'img' : undefined}
      aria-label={label ?? undefined}
      aria-hidden={label ? undefined : true}
      viewBox="0 0 206 48.2"
      fill="currentColor"
      style={{ display: 'block', height: 30, width: 'auto', flex: 'none', ...style }}
    >
      {WORDMARK_LINES.map((d, i) => (
        <path key={i} d={d} />
      ))}
      <text
        dx="0.000 -1.376 0.000 0.413 0.000 0.482"
        x="57.31"
        y="36.53"
        fontFamily="var(--font-mark)"
        fontWeight={600}
        fontSize="34.40"
        letterSpacing="1.38"
      >
        LATENT
      </text>
    </svg>
  )
}

/** The wave mark on its own. Its lines can be animated by the Home intro. */
export function WaveMark({ size = 52, ref }: { size?: number; ref?: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} aria-hidden="true" width={size} height={size} viewBox="0 0 48 48" fill="currentColor" style={{ flex: 'none' }}>
      {WAVE_LINES.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}
