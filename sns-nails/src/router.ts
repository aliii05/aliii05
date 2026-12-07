import { useEffect, useState } from 'react'

export const pages = {
  '/': 'SNS Nails | Nail Salon in Kalkallo, VIC',
  '/services': 'Services & Prices | SNS Nails Kalkallo',
  '/gallery': 'Our Work | SNS Nails Kalkallo',
  '/book': 'Book an Appointment | SNS Nails Kalkallo',
  '/visit': 'Visit Us, Hours & FAQ | SNS Nails Kalkallo',
} as const
export type Path = keyof typeof pages
const clean = (p: string): Path => (p.replace(/\/+$/, '') || '/') in pages ? ((p.replace(/\/+$/, '') || '/') as Path) : '/'

/** Tiny client-side router: intercepts internal links, keeps one SPA (shared booking selection). */
export function usePath() {
  const [path, setPath] = useState<Path>(() => clean(location.pathname))
  useEffect(() => {
    const go = () => setPath(clean(location.pathname))
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest?.('a'); if (!a || a.target || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || !(clean(url.pathname) === url.pathname.replace(/\/+$/, '') || url.pathname === '/')) return
      e.preventDefault()
      if (url.pathname !== location.pathname || url.hash !== location.hash) history.pushState(null, '', url.pathname + url.hash)
      go(); jump(url.hash)
    }
    addEventListener('popstate', go); document.addEventListener('click', click)
    return () => { removeEventListener('popstate', go); document.removeEventListener('click', click) }
  }, [])
  useEffect(() => { document.title = pages[path] }, [path])
  return path
}

function jump(hash: string) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const el = hash && document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView({ behavior: 'smooth' }); else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }))
}
