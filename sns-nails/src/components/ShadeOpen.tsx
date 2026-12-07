import { useEffect, useRef, useState } from 'react'
import { gallery, shades } from '../config/site'
import { useReducedMotion } from '../lib'
import Lightbox from './Lightbox'

/**
 * Scrolling down to this section "opens" a polish by itself: the page opens in a circle from the top, the
 * bottle drops in to the centre and the words rise. It plays each time the section comes into view.
 * Only CSS transitions started by an IntersectionObserver, no scroll-linked sizing, so it behaves the same
 * on iPhone Safari and laptops.
 */
export default function ShadeOpen() {
  const n = shades.length
  const reduced = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const [on, setOn] = useState(false)
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [moved, setMoved] = useState(false)
  const [zoom, setZoom] = useState<number | null>(null)
  const touch = useRef<[number, number] | null>(null)
  const [{ vw, vh }, setVp] = useState({ vw: 390, vh: 844 })

  useEffect(() => {
    const m = () => setVp((v) => (v.vw !== innerWidth || Math.abs(v.vh - innerHeight) > 160 ? { vw: innerWidth, vh: innerHeight } : v))
    setVp({ vw: innerWidth, vh: innerHeight }); addEventListener('resize', m); return () => removeEventListener('resize', m)
  }, [])

  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && e.intersectionRatio >= 0.35) setOn(true)
      else if (!e.isIntersecting) { setOn(false); setMoved(false) } // fully out: reset so it opens again next time
    }, { threshold: [0, 0.35] })
    io.observe(el); return () => io.disconnect()
  }, [])

  const wide = vw >= 768
  const H = Math.max(vh, 600)
  const fs = Math.min(vw * 0.15, H * 0.075)
  const tw = wide ? Math.min(vw * 0.15, (H * 0.55) / 2.4, 240) : Math.min(vw * 0.38, (H - 124 - 120 - 14 - fs * 3.4) / 2.4)
  const th = tw * 2.4
  const top = 124 + Math.max(0, (H - 124 - 104 - (th + 14 + fs * 3.4)) / 2) // clear of the sticky menu chips and the bottom booking bar
  const cy = wide ? H * 0.5 : top + th / 2
  const T = reduced ? 0 : 900
  const ease = 'cubic-bezier(.65,0,.25,1)'
  const show = on || reduced

  const go = (d: number) => { setDir(d); setMoved(true); setI((v) => (v + d + n) % n) }
  const s = shades[i]
  const circle = show ? 'circle(150vmax at 50% 0%)' : 'circle(0px at 50% 0%)'
  const pill = (idx: number, alt: string) => (
    <button type="button" onClick={() => setZoom(idx)} aria-label={`Enlarge photo: ${gallery[idx].alt}`}
      className="mx-[.12em] inline-block aspect-[3/4] h-[.98em] cursor-zoom-in overflow-hidden rounded-[.2em] align-[-.18em] ring-2 ring-ink/20 transition hover:ring-accent active:scale-95">
      <img src={gallery[idx].src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
    </button>
  )

  return (
    <section ref={ref} id="shades" aria-label="Our shades" className="relative overflow-hidden bg-base" style={{ height: H }}
      onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY] }}
      onTouchEnd={(e) => {
        const t0 = touch.current; touch.current = null; if (!t0 || !show) return
        const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1)
      }}>
      {/* opens in a circle from the top as you arrive */}
      <div aria-hidden className="absolute inset-0 bg-surface" style={{ clipPath: circle, WebkitClipPath: circle, transition: reduced ? 'none' : `clip-path ${T}ms ${ease}, -webkit-clip-path ${T}ms ${ease}` }} />

      {/* the bottle drops in */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 z-[5]"
        style={{
          width: tw,
          transform: show ? `translate(-50%, ${cy - th / 2}px)` : `translate(-50%, ${-th - 40}px) rotate(-14deg) scale(.8)`,
          opacity: show ? 1 : 0,
          transition: reduced ? 'none' : `transform ${T}ms cubic-bezier(.2,1.15,.35,1), opacity ${T / 2}ms`,
        }}>
        <img key={s.id} src={s.bottle} alt="" width={375} height={900} loading="lazy" className={`w-full ${moved ? (dir > 0 ? 'swap-r' : 'swap-l') : ''}`} />
      </div>

      {/* words */}
      <h2 key={`${s.id}-${show}`} className={`absolute inset-x-0 px-3 text-center font-flourish font-normal leading-[1.02] ${show ? '' : 'opacity-0'} ${wide ? '-translate-y-1/2' : ''}`}
        style={wide ? { top: cy, fontSize: 'min(8vw, 7.6rem)' } : { top: cy + th / 2 + 14, fontSize: fs }}>
        <span className="sr-only">{s.name}: </span>
        {[
          [s.words[0], pill(s.photo, gallery[s.photo].alt)],
          [s.words[1], <span style={{ color: s.glow }}>{s.words[2]}</span>],
          [pill(s.photo, ''), s.words[3]],
        ].map(([l, r], j) => (
          <span key={j} className={`block ${show ? 'rise' : ''}`} style={{ ['--d' as string]: `${(moved ? 0 : 450) + j * 110}ms`, ...(wide ? { display: 'grid', gridTemplateColumns: `1fr ${tw * 1.8}px 1fr` } : {}) }}>
            <span className={wide ? 'text-right' : ''}>{l}</span>{' '}{wide && <span />}<span className={wide ? 'text-left' : ''}>{r}</span>
          </span>
        ))}
      </h2>

      {/* switch shade + book */}
      <div className={`transition-opacity duration-500 ${show ? 'opacity-100 delay-700' : 'pointer-events-none opacity-0'}`}>
        {(['‹', '›'] as const).map((g, j) => (
          <button key={g} onClick={() => go(j ? 1 : -1)} aria-label={j ? 'Next shade' : 'Previous shade'}
            className={`pill absolute z-10 grid h-12 w-12 -translate-y-1/2 place-items-center text-2xl md:h-14 md:w-14 ${j ? 'right-3 md:right-10' : 'left-3 md:left-10'}`}
            style={{ top: cy }}>{g}</button>
        ))}
        <div className="absolute inset-x-0 bottom-[86px] z-10 md:bottom-5 flex flex-col items-center gap-2">
          <div className="hidden gap-1.5 md:flex" aria-hidden>{shades.map((b, j) => <span key={b.id} className={`h-1.5 rounded-full transition-all duration-500 ${j === i ? 'w-7 bg-ink' : 'w-1.5 bg-ink/35'}`} />)}</div>
          <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-ink/50 md:hidden" aria-hidden>Swipe for the next shade</p>
        </div>
      </div>
      <Lightbox idx={zoom} setIdx={setZoom} />
    </section>
  )
}
