import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

const read = () => {
  const [page = '', slug = ''] = window.location.hash.replace(/^#\/?/, '').split('/')
  return { page, slug }
}

// The photo that travels between the space and a project page.
export const shared = { id: null }

export function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onHash = () => {
      const apply = () => {
        flushSync(() => setRoute(read()))
        window.scrollTo(0, 0)
      }
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (document.startViewTransition && !calm) {
        // A fast second click skips the first transition, which is fine.
        document.startViewTransition(apply).ready.catch(() => {})
      } else apply()
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}
