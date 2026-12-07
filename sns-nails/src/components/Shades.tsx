import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { business, gallery, shades } from '../config/site'
import { useReducedMotion } from '../lib'
import Lightbox from './Lightbox'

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
  const [zoom, setZoom] = useState<number | null>(null) // client photo opened full screen
  const [intro, setIntro] = useState(0) // 0 = bottles waiting off-screen, 1 = flying in, 2 = settled

  useEffect(() => {
    if (!ready) return
    if (reduced) { setIntro(2); return }
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setIntro(1)))
    const t = setTimeout(() => setIntro(2), 1600)
    return () => { cancelAnimationFrame(r); clearTimeout(t) }
  }, [ready, reduced])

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
  // Tap in the hero: the bottle drops down the screen and the page follows it into the shade section.
  const [fly, setFly] = useState<{ i: number; x: number; y: number; r: number; s: number } | null>(null)
  const flying = useRef(0)
  const open = (i: number) => {
    const el = wrap.current
    if (reduced || !el) { if (i !== cur) select(i); document.getElementById('shade')?.scrollIntoView(); return }
    if (flying.current) return
    setCur(i)
    const top = el.getBoundingClientRect().top + scrollY
    const s0 = scrollY, s1 = top + H
    const a = slot(i), from = { x: lerp(a.x, 0, k), y: lerp(a.y, showY, k), r: lerp(a.r, 0, k), s: lerp(1, showS, k) }
    const vA = top + from.y - s0, vB = top + showY - s1 // on-screen y at start / end
    const drop = Math.max(0, H * 0.78 - (vA + vB) / 2) // dip towards the bottom of the screen on the way
    const D = 1500, t0 = performance.now()
    const io = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2)
    // Drive the scroll ourselves. Plain scrollTo(x, y) works in every browser (older iPhone Safari rejects
    // behavior: 'instant'); the page's CSS smooth scrolling is switched off while we do it.
    const root = document.documentElement, prevBehavior = root.style.scrollBehavior
    root.style.scrollBehavior = 'auto'
    const finish = () => { flying.current = 0; root.style.scrollBehavior = prevBehavior; setFly(null) }
    const step = (now: number) => {
      try {
        const u = Math.min(1, (now - t0) / D), e = io(u)
        const sc = s0 + (s1 - s0) * io(clamp((u - 0.22) / 0.78))
        window.scrollTo(0, sc)
        const vy = lerp(vA, vB, e) + drop * Math.sin(Math.PI * u)
        setFly({ i, x: lerp(from.x, 0, e), y: vy + sc - top, r: lerp(from.r, 0, e) + 10 * Math.sin(Math.PI * u), s: lerp(from.s, showS, e) })
        if (u < 1) flying.current = requestAnimationFrame(step)
        else finish()
      } catch {
        finish(); window.scrollTo(0, s1)
      }
    }
    flying.current = requestAnimationFrame(step)
  }
  useEffect(() => () => cancelAnimationFrame(flying.current), [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (p < 0.6) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })

  // geometry in px, relative to the top-centre of the wrapper (hero + shade section)
  const wide = vp.w >= 768
  const H = Math.max(vp.h, 780)
  const Wh = wide ? Math.min(vp.w * 0.16, 230) : Math.min(vp.w * 0.28, 170) // hero bottle width (big)
  const W = wide ? Math.min(vp.w * 0.15, 240) : vp.w * 0.31 // bottle width once it lands in the shade section
  const k = reduced ? (p > 0.5 ? 1 : 0) : ease(p)
  const showY = H * 1.5 + H * (wide ? 0 : -0.17)
  const showS = W / Wh
  const slot = (i: number) => {
    const c = i - (n - 1) / 2
    return { x: c * (wide ? 1.15 : 0.8) * Wh, y: (wide ? H * 0.74 : (H + 150) / 2) + c * (wide ? 0.4 : 0.5) * Wh, r: c * 5, s: 1 }
  }
  const bottleStyle = (i: number): CSSProperties => {
    const a = slot(i)
    let b = { x: 0, y: showY, r: 0, s: showS }, o = 1
    if (i !== cur) { const side = i < cur ? -1 : 1; b = { x: side * vp.w * 0.8, y: showY, r: side * 12, s: showS * 0.85 }; o = 1 - k }
    if (fly && fly.i === i) return {
      transform: `translate(calc(-50% + ${fly.x}px), calc(-50% + ${fly.y}px)) rotate(${fly.r}deg) scale(${fly.s})`, zIndex: 9, transition: 'none',
    }
    const off = intro === 0 ? vp.w * 0.75 + (n - i) * 60 : 0 // intro: start off-screen right
    return {
      transform: `translate(calc(-50% + ${lerp(a.x, b.x, k) + off}px), calc(-50% + ${lerp(a.y, b.y, k) - off * 0.15}px)) rotate(${lerp(a.r, b.r, k) + (intro === 0 ? 28 : 0)}deg) scale(${lerp(a.s, b.s, k)})`,
      opacity: intro === 0 ? 0 : o, zIndex: i === cur && k > 0.02 ? 9 : 2 + i,
      transition: reduced ? 'none' : intro === 1 ? `transform 1.1s cubic-bezier(.2,1.25,.35,1) ${i * 120}ms, opacity .35s ${i * 120}ms`
        : long ? 'transform .85s cubic-bezier(.7,0,.2,1), opacity .6s' : 'transform .12s linear, opacity .12s linear',
    }
  }
  const s = shades[cur]
  const pill = (idx: number, alt: string) => (
    <button type="button" onClick={() => setZoom(idx)} aria-label={`Enlarge photo: ${gallery[idx].alt}`}
      className={`group mx-[.12em] inline-block aspect-[3/4] h-[.98em] cursor-zoom-in overflow-hidden rounded-[.2em] align-[-.18em] ring-2 ring-ink/20 transition hover:ring-accent focus-visible:ring-accent active:scale-95 ${textOn ? 'pointer-events-auto' : ''}`}>
      <img src={gallery[idx].src} alt={alt} className="h-full w-full object-cover" />
    </button>
  )
  const textOn = p > 0.55

  return (
    <div ref={wrap} className="relative" style={{ overflowX: 'clip', ['--h' as string]: `${H}px`, ['--w' as string]: `${W}px` }}>
      {/* HERO */}
      <section id="top" className="relative h-[var(--h)] bg-base">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-0" style={{ background: 'linear-gradient(118deg, transparent 6%, rgba(73,51,44,.05) 14%, rgba(73,51,44,.05) 24%, transparent 32%, transparent 36%, rgba(73,51,44,.045) 44%, rgba(73,51,44,.045) 54%, transparent 62%)' }} />
        </div>
        {ready && (
          <div className="absolute inset-x-0 top-[128px] px-4 text-center md:top-[110px]">
            <h1 className="t-h1 rise mx-auto max-w-[12ch] md:max-w-none" style={{ ['--d' as string]: '120ms' }}>Beauty at your <span className="accent">fingertips.</span></h1>
          </div>
        )}
        {intro === 2 && (
          <dl className="absolute inset-x-0 bottom-5 flex justify-center gap-7 px-4 md:bottom-8 md:left-10 md:justify-start md:gap-10" style={{ opacity: 1 - k * 3 }}>
            {[[business.rating.toFixed(1), 'Google rating'], [business.reviewsLabel, 'Reviews'], ['7', 'Days a week']].map(([v, l], i) => (
              <div key={l} className="rise text-center md:text-left" style={{ ['--d' as string]: `${i * 90}ms` }}>
                <dt className="sr-only">{l}</dt>
                <dd className="num text-[26px] md:text-[34px]">{v}</dd>
                <dd aria-hidden className="mt-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-[.12em] text-ink/65">{l}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* SHADE SECTION: the tapped bottle lands here */}
      <section id="shade" aria-label={`${s.name} shade`} className="relative h-[var(--h)] bg-base"
        onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY] }}
        onTouchEnd={(e) => {
          const t0 = touch.current; touch.current = null; if (!t0) return
          const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1)
        }}>
        <h2 key={s.id} className={`absolute inset-x-0 top-1/2 -translate-y-1/2 px-3 text-center font-flourish text-[16vw] font-normal leading-[1.02] transition-opacity duration-500 md:text-[min(8vw,7.6rem)] pointer-events-none ${textOn ? 'z-[6] opacity-100' : 'opacity-0'}`}
          style={{ paddingTop: wide ? 0 : 'calc(var(--h) * 0.3)' }}>
          {[
            [s.words[0], pill(s.photo, gallery[s.photo].alt)],
            [s.words[1], <span style={{ color: s.glow }}>{s.words[2]}</span>],
            [pill(s.photo, ''), s.words[3]],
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
        <div className="absolute inset-x-0 bottom-[9.4rem] z-10 flex flex-col items-center gap-2 md:bottom-28" aria-hidden>
          <div className="flex gap-1.5">{shades.map((b, i) => <span key={b.id} className={`h-1.5 rounded-full transition-all duration-500 ${i === cur ? 'w-7 bg-ink' : 'w-1.5 bg-ink/35'}`} />)}</div>
          <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-ink/50 md:hidden">Swipe for the next shade</p>
        </div>
        <div className="absolute inset-x-0 bottom-24 z-10 flex justify-center gap-3 px-4 md:bottom-10">
          <a href="#top" className="btn-light"><span aria-hidden>↑</span> All shades</a>
          <a href="#book" className="btn-dark">Book this look <span aria-hidden>→</span></a>
        </div>
      </section>
      <Lightbox idx={zoom} setIdx={setZoom} />

      {/* bottles: one layer across both sections so the chosen bottle can travel between them */}
      <div className="pointer-events-none absolute left-1/2 top-0 z-[5] h-0 w-0">
        {shades.map((b, i) => (
          <button key={b.id} onClick={() => (p < 0.5 ? open(i) : select(i))} aria-label={`See ${b.name}`}
            className="pointer-events-auto absolute left-0 top-0" style={{ width: Wh, ...bottleStyle(i) }} tabIndex={p < 0.5 || i === cur ? 0 : -1}>
            <span aria-hidden className="absolute bottom-[-3%] left-[10%] h-[7%] w-[80%]" style={{ opacity: 1 - k, background: 'radial-gradient(closest-side, rgba(73,51,44,.32), rgba(73,51,44,0))' }} />
            <img src={b.bottle} alt="" width={375} height={900} className={`w-full ${p < 0.05 ? 'bob' : ''} transition-transform duration-300 hover:-translate-y-1`} style={{ animationDelay: `${-i * 0.9}s` }} />
          </button>
        ))}
      </div>
    </div>
  )
}
