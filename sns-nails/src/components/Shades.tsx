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
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setActive(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    addEventListener('keydown', k); return () => { clearTimeout(t); removeEventListener('keydown', k) }
  }, [active])

  const n = shades.length
  function go(d: number) { setActive((a) => (a === null ? a : (a + d + n) % n)) }
  const touch = useRef<[number, number] | null>(null)

  const s = active === null ? null : shades[active]
  const activeY = wide ? 0 : -0.17, activeScale = wide ? 1.55 : 1.6
  const bottleStyle = (i: number): CSSProperties => {
    const c = i - (n - 1) / 2
    if (active === null) {
      // diagonal cascade that spills over the bottom edge of the hero
      const y = `calc(-50% + var(--h) * ${wide ? 0.24 : 0.3} + ${c * (wide ? 0.5 : 0.62)} * var(--w))`
      return { transform: `translate(calc(-50% + ${c * 1.2} * var(--w)), ${y}) rotate(${c * 5}deg)`, opacity: 1, transitionDelay: `${i * 60}ms` }
    }
    const y = `calc(-50% + var(--h) * ${activeY})`
    if (active === i) return { transform: `translate(-50%, ${y}) scale(${activeScale})`, opacity: 1, zIndex: 2 }
    const side = i < active ? -1 : 1
    return { transform: `translate(calc(-50% + ${side} * 80vw), ${y}) scale(${activeScale * 0.85}) rotate(${side * 12}deg)`, opacity: 0 }
  }
  const pill = (src: string, alt: string) => (
    <img src={src} alt={alt} className="mx-[.12em] inline-block h-[.8em] w-[1.6em] rounded-full object-cover align-[-.08em] ring-2 ring-ink/20" />
  )

  return (
    <section id="top" className="relative z-10 h-[var(--h)] transition-colors duration-[900ms]"
      onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY] }}
      onTouchEnd={(e) => {
        const t0 = touch.current; touch.current = null; if (!t0 || active === null) return
        const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1)
      }}
      style={{ overflowX: 'clip', backgroundColor: s ? s.bg : '#130E0C', ['--w' as string]: 'clamp(66px, 19vw, 150px)', ['--h' as string]: 'max(100svh, 780px)' }}>
      {/* slow paint swirl */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-60">
        <div className="swirl absolute left-[-20%] top-[-25%] h-[90vmax] w-[90vmax] rounded-full blur-[90px] transition-colors duration-[900ms]" style={{ backgroundColor: s ? s.glow : '#D3A3AC', opacity: 0.22 }} />
        <div className="swirl-r absolute bottom-[-35%] right-[-25%] h-[80vmax] w-[80vmax] rounded-full blur-[90px] transition-colors duration-[900ms]" style={{ backgroundColor: s ? s.glow : '#A77C69', opacity: 0.18 }} />
      </div>

      {/* intro (hero copy) */}
      {ready && (
        <div className={`absolute inset-x-0 top-[138px] px-4 text-center transition duration-500 md:top-[120px] ${s ? 'pointer-events-none -translate-y-6 opacity-0' : ''}`} aria-hidden={!!s}>
          <p className="eyebrow rise" style={{ ['--d' as string]: '80ms' }}>SNS Nails · Kalkallo</p>
          <h1 className="t-h1 rise mx-auto mt-3 max-w-[12ch] md:max-w-none" style={{ ['--d' as string]: '160ms' }}>Beauty at your <span className="accent">fingertips.</span></h1>
          <p className="t-lede rise mx-auto mt-4 max-w-md text-[15px] md:text-[16px]" style={{ ['--d' as string]: '260ms' }}>Beautiful nails, personalised care and attention to every detail. Discover your next favourite nail design in Kalkallo.</p>
          <div className="rise mx-auto mt-5 flex max-w-sm flex-col gap-2.5 sm:max-w-none sm:flex-row sm:justify-center" style={{ ['--d' as string]: '360ms' }}>
            <a href="#book" className="btn-dark">Book an Appointment <span aria-hidden>→</span></a>
            <a href="#services" className="btn-light">Explore Our Services</a>
          </div>
          <a href="#reviews" className="rise mt-4 inline-flex items-center gap-2 text-[13px] text-ink/70" style={{ ['--d' as string]: '440ms' }}>
            <Stars className="text-accent" /> <b className="font-extrabold text-ink">{business.rating.toFixed(1)}</b> Google · {business.reviewsLabel} reviews
          </a>
          <p className="rise mt-3 text-[11px] font-semibold uppercase tracking-[.22em] text-ink/45" style={{ ['--d' as string]: '520ms' }}>Tap a bottle ↓</p>
        </div>
      )}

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

      {/* prev / next */}
      {(['‹', '›'] as const).map((g, k) => (
        <button key={g} onClick={() => go(k ? 1 : -1)} aria-label={k ? 'Next shade' : 'Previous shade'} tabIndex={s ? 0 : -1}
          className={`pill absolute z-10 grid h-12 w-12 place-items-center text-2xl transition duration-500 md:h-14 md:w-14 ${k ? 'right-3 md:right-10' : 'left-3 md:left-10'} ${s ? '' : 'pointer-events-none opacity-0'}`}
          style={{ top: `calc(50% + var(--h) * ${activeY})`, transform: 'translateY(-50%)' }}>{g}</button>
      ))}
      <div className={`absolute inset-x-0 bottom-[10.5rem] z-10 flex flex-col items-center gap-2 transition duration-500 md:bottom-28 ${s ? '' : 'pointer-events-none opacity-0'}`} aria-hidden>
        <div className="flex gap-1.5">{shades.map((b, i) => <span key={b.id} className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? 'w-7 bg-ink' : 'w-1.5 bg-ink/35'}`} />)}</div>
        <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-ink/50 md:hidden">Swipe for the next shade</p>
      </div>

      {/* controls */}
      <div className={`absolute inset-x-0 bottom-24 z-10 flex justify-center gap-3 px-4 transition duration-500 md:bottom-10 ${s ? '' : 'pointer-events-none translate-y-6 opacity-0'}`}>
        <button ref={back} onClick={() => setActive(null)} className="btn-light" tabIndex={s ? 0 : -1}><span aria-hidden>←</span> All shades</button>
        <a href="#book" className="btn-dark" tabIndex={s ? 0 : -1}>Book this look <span aria-hidden>→</span></a>
      </div>
    </section>
  )
}
