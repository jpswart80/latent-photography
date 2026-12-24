import Link from 'next/link'

import { Roll } from '@/components/Roll'

export default function NotFound() {
  return (
    <main style={{ minHeight: '70vh', padding: 'calc(var(--top) + 120px) var(--pad-x) 96px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 28 }}>
      <div className="label" style={{ color: 'var(--muted)' }}>404</div>
      <h1 className="h1">This page isn&rsquo;t here.</h1>
      <Link href="/" className="pill"><Roll>BACK HOME</Roll></Link>
    </main>
  )
}
