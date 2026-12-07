import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { business, gallery, shades } from '../config/site'
import { useReducedMotion } from '../lib'
import Stars from './Stars'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/**
 * Hero with a diagonal cascade of SNS bottles. Tapping one (or simply scrolling) carries that bottle
 * down out of the hero into the shade section below, where it lands inside a big statement built
 * around its matching real client photo. Swipe / arrows switch shade there.
 */
export default function Shades({ ready }: { ready: boolean }) {
  const n = shades.length
  const wrap = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [cur, setCur] = useState(0)
  const [p, setP] = useState(0) // 0 = hero in view, 1 = shade section in view
  const [vp, setVp] = useState({ w: 390, h: 844 })
  const [long, setLong] = useState(false) // long transition while switching shade
  const touch = useRef<[number, number] | null>(null)

  useEffect(() => {
    let raf = 0
    const run = () => {
      raf = 0
      const r = wrap.current?.getBoundingClientRect(); if (!r) return
      setP(clamp(-r.top / (r.height / 2)))
      setVp({ w: innerWidth, h: innerHeight })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(run) }
    run(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])

  const select = (i: number) => { setLong(true); setCur(i); setTimeout(() => setLong(false), 900) }
  const go = (d: number) => select((cur + d + n) % n)
  const open = (i: number) => {
    if (i !== cur) select(i)
    document.getElementById('shade')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (p < 0.6) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })

  // geometry in px, relative to the top-centre of the wrapper (hero + shade section)
  const wide = vp.w >= 768
  const H = Math.max(vp.h, 780)
  const W = Math.min(Math.max(66, vp.w * 0.19), 150) // bottle width
  const k = reduced ? (p > 0.5 ? 1 : 0) : ease(p)
  const showY = H * 1.5 + H * (wide ? 0 : -0.17)
  const showS = wide ? 1.55 : 1.6
  const slot = (i: number) => {
    const c = i - (n - 1) / 2
    return { x: c * 1.2 * W, y: H * (wide ? 0.74 : 0.8) + c * (wide ? 0.5 : 0.62) * W, r: c * 5, s: 1 }
  }
  const bottleStyle = (i: number): CSSProperties => {
    const a = slot(i)
    let b = { x: 0, y: showY, r: 0, s: showS }, o = 1
    if (i !== cur) { const side = i < cur ? -1 : 1; b = { x: side * vp.w * 0.8, y: showY, r: side * 12, s: showS * 0.85 }; o = 1 - k }
    return {
      transform: `translate(calc(-50% + ${lerp(a.x, b.x, k)}px), calc(-50% + ${lerp(a.y, b.y, k)}px)) rotate(${lerp(a.r, b.r, k)}deg) scale(${lerp(a.s, b.s, k)})`,
      opacity: o, zIndex: i === cur ? 3 : 2,
      transition: reduced ? 'none' : long ? 'transform .85s cubic-bezier(.7,0,.2,1), opacity .6s' : 'transform .12s linear, opacity .12s linear',
    }
  }
  const s = shades[cur]
  const pill = (src: string, alt: string) => (
    <img src={src} alt={alt} className="mx-[.12em] inline-block h-[.8em] w-[1.6em] rounded-full object-cover align-[-.08em] ring-2 ring-ink/20" />
  )
  const textOn = p > 0.55

  return (
    <div ref={wrap} className="relative" style={{ overflowX: 'clip', ['--h' as string]: `${H}px`, ['--w' as string]: `${W}px` }}>
      {/* HERO */}
      <section id="top" className="relative h-[var(--h)] bg-base">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-60">
          <div className="swirl absolute left-[-20%] top-[-25%] h-[90vmax] w-[90vmax] rounded-full bg-accent blur-[90px]" style={{ opacity: 0.22 }} />
          <div className="swirl-r absolute bottom-[-35%] right-[-25%] h-[80vmax] w-[80vmax] rounded-full bg-rose blur-[90px]" style={{ opacity: 0.16 }} />
        </div>
        {ready && (
          <div className="absolute inset-x-0 top-[138px] px-4 text-center md:top-[120px]">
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
      </section>

      {/* SHADE SECTION: the tapped bottle lands here */}
      <section id="shade" aria-label={`${s.name} shade`} className="relative h-[var(--h)] transition-colors duration-[900ms]" style={{ backgroundColor: s.bg }}
        onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY] }}
        onTouchEnd={(e) => {
          const t0 = touch.current; touch.current = null; if (!t0) return
          const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1)
        }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-60">
          <div className="swirl absolute left-[-25%] top-[-20%] h-[90vmax] w-[90vmax] rounded-full blur-[90px] transition-colors duration-[900ms]" style={{ backgroundColor: s.glow, opacity: 0.2 }} />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[28%] bg-gradient-to-b from-base to-transparent" />
        <h2 key={s.id} className={`absolute inset-x-0 top-1/2 -translate-y-1/2 px-3 text-center text-[12.5vw] font-extrabold uppercase leading-[.95] tracking-[-.035em] transition-opacity duration-500 md:text-[min(6.2vw,6rem)] ${textOn ? 'opacity-100' : 'opacity-0'}`}
          style={{ paddingTop: wide ? 0 : 'calc(var(--h) * 0.3)' }}>
          {[
            [s.words[0], pill(gallery[s.photo].src, gallery[s.photo].alt)],
            [s.words[1], <span style={{ color: s.glow }}>{s.words[2]}</span>],
            [pill(gallery[s.photo].src, ''), s.words[3]],
          ].map(([l, r], i) => (
            <span key={i} className={`block md:grid md:grid-cols-[1fr_calc(var(--w)*1.8)_1fr] ${textOn ? 'rise' : ''}`} style={{ ['--d' as string]: `${150 + i * 90}ms` }}>
              <span className="md:text-right">{l}</span>{' '}<span className="hidden md:block" /><span className="md:text-left">{r}</span>
            </span>
          ))}
        </h2>
        {(['‹', '›'] as const).map((g, i) => (
          <button key={g} onClick={() => go(i ? 1 : -1)} aria-label={i ? 'Next shade' : 'Previous shade'}
            className={`pill absolute z-10 grid h-12 w-12 -translate-y-1/2 place-items-center text-2xl md:h-14 md:w-14 ${i ? 'right-3 md:right-10' : 'left-3 md:left-10'}`}
            style={{ top: `calc(50% + var(--h) * ${wide ? 0 : -0.17})` }}>{g}</button>
        ))}
        <div className="absolute inset-x-0 bottom-[10.5rem] z-10 flex flex-col items-center gap-2 md:bottom-28" aria-hidden>
          <div className="flex gap-1.5">{shades.map((b, i) => <span key={b.id} className={`h-1.5 rounded-full transition-all duration-500 ${i === cur ? 'w-7 bg-ink' : 'w-1.5 bg-ink/35'}`} />)}</div>
          <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-ink/50 md:hidden">Swipe for the next shade</p>
        </div>
        <div className="absolute inset-x-0 bottom-24 z-10 flex justify-center gap-3 px-4 md:bottom-10">
          <a href="#top" className="btn-light"><span aria-hidden>↑</span> All shades</a>
          <a href="#book" className="btn-dark">Book this look <span aria-hidden>→</span></a>
        </div>
      </section>

      {/* bottles: one layer across both sections so the chosen bottle can travel between them */}
      <div className="pointer-events-none absolute left-1/2 top-0 z-[5] h-0 w-0">
        {shades.map((b, i) => (
          <button key={b.id} onClick={() => (p < 0.5 ? open(i) : select(i))} aria-label={`See ${b.name}`}
            className="pointer-events-auto absolute left-0 top-0" style={{ width: W, ...bottleStyle(i) }} tabIndex={p < 0.5 || i === cur ? 0 : -1}>
            <img src={b.bottle} alt="" width={389} height={838} className={`w-full ${p < 0.05 ? 'bob' : ''} transition-transform duration-300 hover:-translate-y-1`} style={{ animationDelay: `${-i * 0.9}s` }} />
            <span className="mt-2 block text-[11px] font-semibold uppercase tracking-[.18em] text-ink/60 md:text-xs" style={{ opacity: 1 - k * 2 }}>{b.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
