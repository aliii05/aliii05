import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { business, shades } from '../config/site'
import { useReducedMotion } from '../lib'
import ShadePage, { type Origin } from './ShadePage'

/**
 * Hero: a diagonal cascade of SNS bottles that fly in on load, the title and the ratings.
 * The bottles stay put while the page scrolls. Tapping one opens its own full-screen shade page
 * (ShadePage) with a fly-in animation.
 */
export default function Shades({ ready }: { ready: boolean }) {
  const n = shades.length
  const reduced = useReducedMotion()
  const [vp, setVp] = useState({ w: 390, h: 844 })
  const [intro, setIntro] = useState(0) // 0 = bottles waiting off-screen, 1 = flying in, 2 = settled
  const [page, setPage] = useState<Origin | null>(null)
  const btns = useRef<(HTMLButtonElement | null)[]>([])
  const touch = useRef<{ x: number; y: number; t: number } | null>(null)

  useEffect(() => {
    if (!ready) return
    if (reduced) { setIntro(2); return }
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setIntro(1)))
    const t = setTimeout(() => setIntro(2), 1600)
    return () => { cancelAnimationFrame(r); clearTimeout(t) }
  }, [ready, reduced])

  // Only re-measure when the width changes (or the height a lot), so the iPhone toolbar
  // showing/hiding while scrolling doesn't resize anything.
  useEffect(() => {
    const m = () => setVp((v) => (v.w !== innerWidth || Math.abs(v.h - innerHeight) > 160 ? { w: innerWidth, h: innerHeight } : v))
    setVp({ w: innerWidth, h: innerHeight })
    addEventListener('resize', m); return () => removeEventListener('resize', m)
  }, [])

  // geometry in px, relative to the top-centre of the hero
  const wide = vp.w >= 768
  // The hero is exactly the visible screen. The bottle cascade is sized to fit between the bottom of the
  // title and the top of the ratings, so nothing ever overlaps, on phones or laptops.
  const H = Math.max(vp.h, 600)
  const titleBottom = wide ? 118 + Math.min(120, vp.w * 0.1) * 1.25 : 250
  const statsTop = H - (wide ? 108 : 95)
  const span = wide ? 3.6 : 3.9 // cascade height in bottle widths (bottle 2.4 + diagonal drop)
  const Wh = Math.min(wide ? Math.min(vp.w * 0.16, 230) : Math.min(vp.w * 0.28, 170), (statsTop - titleBottom - 16) / span)
  const cy = (titleBottom + statsTop) / 2
  const slot = (i: number) => {
    const c = i - (n - 1) / 2
    return { x: c * (wide ? 1.3 : 0.8) * Wh, y: cy + c * (wide ? 0.4 : 0.5) * Wh, r: c * 5 }
  }

  const originOf = (i: number): Origin | null => {
    const b = btns.current[i]; if (!b) return null
    const r = b.getBoundingClientRect()
    if (r.bottom < 0 || r.top > innerHeight) return null
    return { i, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: Wh, r: slot(i).r }
  }
  const open = (i: number) => { if (page) return; const o = originOf(i); if (o) setPage(o) }

  const bottleStyle = (i: number): CSSProperties => {
    const a = slot(i)
    const off = intro === 0 ? vp.w * 0.75 + (n - i) * 60 : 0 // intro: start off-screen right
    return {
      width: Wh,
      transform: `translate(calc(-50% + ${a.x + off}px), calc(-50% + ${a.y - off * 0.15}px)) rotate(${a.r + (intro === 0 ? 28 : 0)}deg)`,
      opacity: intro === 0 || page?.i === i ? 0 : 1, zIndex: 2 + i,
      transition: reduced ? 'none' : intro === 1 ? `transform 1.1s cubic-bezier(.2,1.25,.35,1) ${i * 120}ms, opacity .35s ${i * 120}ms` : 'opacity .15s',
    }
  }

  return (
    <section id="top" className="relative bg-base" style={{ height: H, overflowX: 'clip' }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(118deg, transparent 6%, rgba(73,51,44,.05) 14%, rgba(73,51,44,.05) 24%, transparent 32%, transparent 36%, rgba(73,51,44,.045) 44%, rgba(73,51,44,.045) 54%, transparent 62%)' }} />
      </div>
      {ready && (
        <div className="absolute inset-x-0 top-[128px] px-4 text-center md:top-[110px]">
          <h1 className="t-h1 mx-auto max-w-[12ch] md:max-w-none">
            <span className="rise inline-block" style={{ ['--d' as string]: '100ms' }}>Beauty at your</span>{' '}
            <span className="accent rise inline-block" style={{ ['--d' as string]: '450ms' }}>fingertips.</span>
          </h1>
        </div>
      )}
      {intro === 2 && (
        <dl className="absolute inset-x-0 flex justify-center gap-7 px-4 md:left-10 md:justify-start md:gap-10" style={{ top: H - (wide ? 100 : 78) }}>
          {[[business.rating.toFixed(1), 'Google rating'], [business.reviewsLabel, 'Reviews'], ['7', 'Days a week']].map(([v, l], i) => (
            <div key={l} className="rise text-center md:text-left" style={{ ['--d' as string]: `${i * 90}ms` }}>
              <dt className="sr-only">{l}</dt>
              <dd className="num text-[26px] md:text-[34px]">{v}</dd>
              <dd aria-hidden className="mt-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-[.12em] text-ink/65">{l}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* bottles */}
      <div className="absolute left-1/2 top-0 h-0 w-0">
        {shades.map((b, i) => (
          <button key={b.id} ref={(el) => { btns.current[i] = el }} type="button" aria-label={`Open ${b.name}`}
            className="absolute left-0 top-0 block cursor-pointer touch-manipulation" style={bottleStyle(i)}
            onClick={() => open(i)}
            // iPhone: open straight from the touch (a short tap that didn't move), don't wait for a click
            onTouchStart={(e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY, t: Date.now() } }}
            onTouchEnd={(e) => {
              const s = touch.current; touch.current = null; if (!s) return
              const t = e.changedTouches[0]
              if (Math.hypot(t.clientX - s.x, t.clientY - s.y) < 12 && Date.now() - s.t < 600) { e.preventDefault(); open(i) }
            }}>
            <span aria-hidden className="pointer-events-none absolute bottom-[-3%] left-[10%] h-[7%] w-[80%]" style={{ background: 'radial-gradient(closest-side, rgba(73,51,44,.32), rgba(73,51,44,0))' }} />
            <img src={b.bottle} alt="" width={375} height={900} draggable={false} className="pointer-events-none block w-full select-none bob" style={{ animationDelay: `${-i * 0.9}s` }} />
          </button>
        ))}
      </div>

      {page && <ShadePage from={page} reduced={reduced} home={originOf}
        onClosed={(_, book) => { setPage(null); if (book) setTimeout(() => document.getElementById('book')?.scrollIntoView(), 60) }} />}
    </section>
  )
}
