import { useCallback, useState } from 'react'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Services from './components/Services'
import Gallery from './components/Gallery'
import Reviews from './components/Reviews'
import Booking from './components/Booking'
import Contact from './components/Contact'
import Footer from './components/Footer'
import StickyBook from './components/StickyBook'
import Shades from './components/Shades'
import Faq from './components/Faq'
import { Selection, useReveal } from './lib'
import { usePath } from './router'

const next = [
  ['Services & prices', 'Gel-X, BIAB, shellac and nail art, with clear prices.', '/services'],
  ['Our work', 'Real sets from real clients, made in Kalkallo.', '/gallery'],
  ['Visit us', '30 Stilt St, Kalkallo. Hours, directions and FAQ.', '/visit'],
]

export default function App() {
  const [ready, setReady] = useState(false)
  const [sel, setSel] = useState<Selection>({})
  const path = usePath()
  const done = useCallback(() => setReady(true), [])
  useReveal(`${ready}${path}`)
  return (
    <div className="grain">
      <Loader onDone={done} />
      <Nav path={path} />
      <main key={path} className="page-in">
        {path === '/' && (<>
          <Shades ready={ready} />
          <Reviews />
          <section className="section !pt-4" aria-label="Explore">
            <div className="mx-auto grid max-w-7xl gap-3 md:grid-cols-3">
              {next.map(([t, d, h], i) => (
                <a key={h} href={h} data-reveal style={{ ['--d' as string]: `${i * 100}ms` }} className="group flex items-end justify-between gap-4 rounded-[1.75rem] border border-ink/10 bg-surface p-6 transition hover:border-accent/50 md:min-h-[200px]">
                  <span><span className="block text-2xl font-extrabold tracking-tight">{t}</span><span className="mt-2 block text-sm text-ink/60">{d}</span></span>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-base transition group-hover:translate-x-1">→</span>
                </a>
              ))}
            </div>
          </section>
        </>)}
        {path === '/services' && <div className="pt-16"><Services sel={sel} setSel={setSel} /></div>}
        {path === '/gallery' && <div className="pt-16"><Gallery /></div>}
        {path === '/book' && <div className="pt-16"><Booking sel={sel} setSel={setSel} /></div>}
        {path === '/visit' && <div className="pt-16"><Contact /><Faq /></div>}
      </main>
      <Footer />
      <StickyBook path={path} />
    </div>
  )
}
