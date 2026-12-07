import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { business, gallery, shades } from '../config/site'
import Stars from './Stars'

/** Tap a bottle: the others drop away, it flies to the centre of a big statement built around its real client photo. */
export default function Shades({ ready }: { ready: boolean }) {
  const [active, setActive] = useState<number | null>(null)
  const [wide, setWide] = useState(false)
  const back = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const m = matchMedia('(min-width: 768px)'); const f = () => setWide(m.matches); f()
    m.addEventListener('change', f); return () => m.removeEventListener('change', f)
  }, [])
  useEffect(() => {
    if (active === null) return
    const t = setTimeout(() => back.current?.focus({ preventScroll: true }), 700)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    addEventListener('keydown', k); return () => { clearTimeout(t); removeEventListener('keydown', k) }
  }, [active])

  const s = active === null ? null : shades[active]
  const bottleStyle = (i: number): CSSProperties => {
    const rowX = `calc(-50% + ${(i - 1.5) * 1.2} * var(--w))`
    if (active === null) return { transform: `translate(${rowX}, calc(-50% + var(--h) * ${wide ? 0.2 : 0.25}))`, opacity: 1, transitionDelay: `${i * 60}ms` }
    if (active === i) return { transform: `translate(-50%, calc(-50% + var(--h) * ${wide ? 0 : -0.17})) scale(${wide ? 1.55 : 1.6})`, opacity: 1, zIndex: 2 }
    return { transform: `translate(${rowX}, calc(-50% + var(--h) * 0.7))`, opacity: 0, transitionDelay: `${Math.abs(i - active) * 50}ms` }
  }
  const pill = (src: string, alt: string) => (
    <img src={src} alt={alt} className="mx-[.12em] inline-block h-[.8em] w-[1.6em] rounded-full object-cover align-[-.08em] ring-2 ring-ink/20" />
  )

  return (
    <section id="top" className="relative h-[var(--h)] overflow-hidden transition-colors duration-[900ms]"
      style={{ backgroundColor: s ? s.bg : '#130E0C', ['--w' as string]: 'clamp(66px, 19vw, 150px)', ['--h' as string]: 'max(100svh, 780px)' }}>
      {/* slow paint swirl */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60">
        <div className="swirl absolute left-[-20%] top-[-25%] h-[90vmax] w-[90vmax] rounded-full blur-[90px] transition-colors duration-[900ms]" style={{ backgroundColor: s ? s.glow : '#D3A3AC', opacity: 0.22 }} />
        <div className="swirl-r absolute bottom-[-35%] right-[-25%] h-[80vmax] w-[80vmax] rounded-full blur-[90px] transition-colors duration-[900ms]" style={{ backgroundColor: s ? s.glow : '#A77C69', opacity: 0.18 }} />
      </div>

      {/* intro (hero copy) */}
      {ready && (
        <div className={`absolute inset-x-0 top-[92px] px-4 text-center transition duration-500 md:top-[120px] ${s ? 'pointer-events-none -translate-y-6 opacity-0' : ''}`} aria-hidden={!!s}>
          <p className="eyebrow rise" style={{ ['--d' as string]: '80ms' }}>SNS Nails · Kalkallo</p>
          <h1 className="t-h1 rise mx-auto mt-3 max-w-[12ch] md:max-w-none" style={{ ['--d' as string]: '160ms' }}>Beauty at your <span className="accent">fingertips.</span></h1>
          <p className="t-lede rise mx-auto mt-4 max-w-md text-[15px] md:text-base" style={{ ['--d' as string]: '260ms' }}>Beautiful nails, personalised care and attention to every detail. Discover your next favourite nail design in Kalkallo.</p>
          <div className="rise mx-auto mt-5 flex max-w-sm flex-col gap-2.5 sm:max-w-none sm:flex-row sm:justify-center" style={{ ['--d' as string]: '360ms' }}>
            <a href="/book" className="btn-dark">Book an Appointment <span aria-hidden>→</span></a>
            <a href="/services" className="btn-light">Explore Our Services</a>
          </div>
          <a href="/#reviews" className="rise mt-4 inline-flex items-center gap-2 text-[13px] text-ink/70" style={{ ['--d' as string]: '440ms' }}>
            <Stars className="text-accent" /> <b className="font-extrabold text-ink">{business.rating.toFixed(1)}</b> Google · {business.reviewsLabel} reviews
          </a>
        </div>
      )}
      <p className={`absolute inset-x-0 z-[1] text-center text-[11px] font-semibold uppercase tracking-[.22em] text-ink/45 transition-opacity duration-500 ${s ? 'opacity-0' : ''}`}
        style={{ top: `calc(50% + var(--h) * ${wide ? 0.2 : 0.25} + var(--w) * 1.25 + 26px)` }}>Tap a bottle ↑</p>

      {/* statement around the chosen bottle */}
      {s && (
        <h3 key={s.id} className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-3 text-center text-[12.5vw] font-extrabold uppercase leading-[.95] tracking-[-.035em] md:text-[min(6.2vw,6rem)]"
          style={{ paddingTop: wide ? 0 : 'calc(var(--h) * 0.3)' }}>
          {[
            [s.words[0], pill(gallery[s.photo].src, gallery[s.photo].alt)],
            [s.words[1], <span style={{ color: s.glow }}>{s.words[2]}</span>],
            [pill(gallery[s.photo].src, ''), s.words[3]],
          ].map(([l, r], n) => (
            <span key={n} className="rise block md:grid md:grid-cols-[1fr_calc(var(--w)*1.8)_1fr]" style={{ ['--d' as string]: `${250 + n * 90}ms` }}>
              <span className="md:text-right">{l}</span>{' '}<span className="hidden md:block" /><span className="md:text-left">{r}</span>
            </span>
          ))}
        </h3>
      )}

      {/* bottles */}
      {shades.map((b, i) => (
        <button key={b.id} onClick={() => setActive(active === i ? null : i)} aria-label={active === i ? 'Back to all shades' : `See ${b.name}`}
          tabIndex={active !== null && active !== i ? -1 : 0}
          className="absolute left-1/2 top-1/2 w-[var(--w)] transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)] motion-reduce:duration-0"
          style={bottleStyle(i)}>
          <img src={b.bottle} alt="" width={389} height={838} className={`w-full ${active === null ? 'bob' : ''} transition-transform duration-300 hover:-translate-y-1`} style={{ animationDelay: `${-i * 0.9}s` }} />
          <span className={`mt-2 block text-[11px] font-semibold uppercase tracking-[.18em] text-ink/60 transition-opacity md:text-xs ${active === null ? 'opacity-100' : 'opacity-0'}`}>{b.name}</span>
        </button>
      ))}

      {/* controls */}
      <div className={`absolute inset-x-0 bottom-24 z-10 flex justify-center gap-3 px-4 transition duration-500 md:bottom-10 ${s ? '' : 'pointer-events-none translate-y-6 opacity-0'}`}>
        <button ref={back} onClick={() => setActive(null)} className="btn-light" tabIndex={s ? 0 : -1}><span aria-hidden>←</span> All shades</button>
        <a href="/book" className="btn-dark" tabIndex={s ? 0 : -1}>Book this look <span aria-hidden>→</span></a>
      </div>
    </section>
  )
}
