import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { gallery, shades } from '../config/site'

/** Tap a bottle: the others drop away, it flies to the centre of a big statement built around its real client photo. */
export default function Shades() {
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
    if (active === null) return { transform: `translate(${rowX}, calc(-50% + 9svh))`, opacity: 1, transitionDelay: `${i * 60}ms` }
    if (active === i) return { transform: `translate(-50%, calc(-50% + ${wide ? 0 : -16}svh)) scale(${wide ? 1.55 : 1.6})`, opacity: 1, zIndex: 2 }
    return { transform: `translate(${rowX}, calc(-50% + 70svh))`, opacity: 0, transitionDelay: `${Math.abs(i - active) * 50}ms` }
  }
  const pill = (src: string, alt: string) => (
    <img src={src} alt={alt} className="mx-[.12em] inline-block h-[.8em] w-[1.6em] rounded-full object-cover align-[-.08em] ring-2 ring-ink/20" />
  )

  return (
    <section id="shades" aria-label="Find your shade" className="relative h-[100svh] min-h-[640px] overflow-hidden transition-colors duration-[900ms]"
      style={{ backgroundColor: s ? s.bg : '#130E0C', ['--w' as string]: 'clamp(66px, 19vw, 150px)' }}>
      {/* slow paint swirl */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60">
        <div className="swirl absolute left-[-20%] top-[-25%] h-[90vmax] w-[90vmax] rounded-full blur-[90px] transition-colors duration-[900ms]" style={{ backgroundColor: s ? s.glow : '#D3A3AC', opacity: 0.22 }} />
        <div className="swirl-r absolute bottom-[-35%] right-[-25%] h-[80vmax] w-[80vmax] rounded-full blur-[90px] transition-colors duration-[900ms]" style={{ backgroundColor: s ? s.glow : '#A77C69', opacity: 0.18 }} />
      </div>

      {/* intro */}
      <div className={`absolute inset-x-0 top-[13%] px-4 text-center transition duration-500 ${s ? 'pointer-events-none -translate-y-6 opacity-0' : ''}`}>
        <p className="eyebrow">The SNS polish bar</p>
        <h2 className="t-h2 mt-3">Find your <span className="accent">shade</span></h2>
        <p className="t-lede mx-auto mt-3 max-w-xs">Tap a bottle to see the real set it inspired.</p>
      </div>

      {/* statement around the chosen bottle */}
      {s && (
        <h3 key={s.id} className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-3 text-center text-[12.5vw] font-extrabold uppercase leading-[.95] tracking-[-.035em] md:text-[min(6.2vw,6rem)]"
          style={{ paddingTop: wide ? 0 : '30svh' }}>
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
        <a href="#book" className="btn-dark" tabIndex={s ? 0 : -1}>Book this look <span aria-hidden>→</span></a>
      </div>
    </section>
  )
}
