import { useEffect, useRef, useState } from 'react'
import { gallery, shades } from '../config/site'
import Lightbox from './Lightbox'

export type Origin = { i: number; cx: number; cy: number; w: number; r: number }

/**
 * Full-screen "page" for one shade. The tapped bottle flies from its spot in the hero to the centre while
 * the page opens in a circle from that bottle; then the words and real client photos rise in.
 * No page scrolling is involved, so it behaves the same on every phone. Back (or the iPhone back swipe)
 * flies the bottle home again.
 */
export default function ShadePage({ from, reduced, home, onClosed }: {
  from: Origin
  reduced: boolean
  home: (i: number) => Origin | null // where to fly back to (null: just fade)
  onClosed: (i: number, book: boolean) => void
}) {
  const n = shades.length
  const [i, setI] = useState(from.i)
  const [phase, setPhase] = useState<'in' | 'open' | 'out'>('in')
  const [shown, setShown] = useState(false) // words + controls visible
  const [back, setBack] = useState<Origin | null>(null)
  const [dir, setDir] = useState(1)
  const [zoom, setZoom] = useState<number | null>(null)
  const book = useRef(false)
  const iRef = useRef(i); iRef.current = i
  const touch = useRef<[number, number] | null>(null)

  const [{ vw, vh }] = useState({ vw: innerWidth, vh: innerHeight })
  const wide = vw >= 768
  const tw = wide ? Math.min(vw * 0.15, (vh * 0.55) / 2.4, 240) : Math.min(vw * 0.38, (vh * 0.42) / 2.4)
  const th = tw * 2.4
  const fs = Math.min(vw * 0.15, vh * 0.075) // phone statement size
  const top = Math.max(74, (vh - 56 - (th + 14 + fs * 3.1)) / 2 + 22) // centre bottle + words on phones
  const cx = vw / 2, cy = wide ? vh * 0.52 : top + th / 2
  const T = reduced ? 0 : 800

  // open: next frame start the transitions; lock page scroll; add a history entry so Back closes it
  useEffect(() => {
    const root = document.documentElement, prev = root.style.overflow
    root.style.overflow = 'hidden'
    history.pushState({ snsShade: true }, '')
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setPhase('open')))
    const t = window.setTimeout(() => setShown(true), T * 0.65)
    const onPop = () => {
      setShown(false)
      if (book.current || reduced) { onClosed(iRef.current, book.current); return }
      setBack(home(iRef.current)); setPhase('out')
      window.setTimeout(() => onClosed(iRef.current, false), T)
    }
    addEventListener('popstate', onPop)
    return () => { cancelAnimationFrame(r); clearTimeout(t); removeEventListener('popstate', onPop); root.style.overflow = prev }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = () => history.back()
  const toBook = () => { book.current = true; history.back() }
  const go = (d: number) => { setDir(d); setI((v) => (v + d + n) % n) }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (zoom !== null) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })

  const o = phase === 'in' ? from : phase === 'out' ? back : null
  const bottle = o
    ? `translate(${o.cx - tw / 2}px, ${o.cy - th / 2}px) rotate(${o.r}deg) scale(${o.w / tw})`
    : `translate(${cx - tw / 2}px, ${cy - th / 2}px)`
  const ease = 'cubic-bezier(.65,0,.25,1)'
  const circle = phase === 'open' ? `circle(150vmax at ${from.cx}px ${from.cy}px)` : `circle(0px at ${(back ?? from).cx}px ${(back ?? from).cy}px)`
  const s = shades[i]
  const pill = (idx: number, alt: string) => (
    <button type="button" onClick={() => setZoom(idx)} aria-label={`Enlarge photo: ${gallery[idx].alt}`}
      className="mx-[.12em] inline-block aspect-[3/4] h-[.98em] cursor-zoom-in overflow-hidden rounded-[.2em] align-[-.18em] ring-2 ring-ink/20 transition hover:ring-accent active:scale-95">
      <img src={gallery[idx].src} alt={alt} className="h-full w-full object-cover" />
    </button>
  )

  return (
    <div role="dialog" aria-modal="true" aria-label={`${s.name} shade`} className="fixed inset-0 z-[80]"
      onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY] }}
      onTouchEnd={(e) => {
        const t0 = touch.current; touch.current = null; if (!t0) return
        const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1)
      }}>
      {/* the page opens in a circle from the tapped bottle */}
      <div className="absolute inset-0 bg-base" style={{ clipPath: circle, WebkitClipPath: circle, transition: reduced ? 'none' : `clip-path ${T}ms ${ease}, -webkit-clip-path ${T}ms ${ease}` }} />

      {/* top bar */}
      <div className={`absolute inset-x-0 top-0 z-10 flex items-center justify-between px-3 pt-3 transition-opacity duration-300 sm:px-6 ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        <button onClick={close} className="pill flex h-12 items-center gap-2 px-5 text-[14px] font-semibold"><span aria-hidden>←</span> All shades</button>
        <button onClick={toBook} className="btn-dark !min-h-[44px] !px-5 !py-2.5">Book this look</button>
      </div>

      {/* words */}
      <h2 key={s.id} className={`absolute inset-x-0 px-3 text-center font-flourish font-normal leading-[1.02] ${shown ? '' : 'opacity-0'} ${wide ? 'top-1/2 -translate-y-1/2' : ''}`}
        style={wide ? { top: cy, fontSize: 'min(8vw, 7.6rem)' } : { top: cy + th / 2 + 14, fontSize: fs }}>
        {[
          [s.words[0], pill(s.photo, gallery[s.photo].alt)],
          [s.words[1], <span style={{ color: s.glow }}>{s.words[2]}</span>],
          [pill(s.photo, ''), s.words[3]],
        ].map(([l, r], j) => (
          <span key={j} className={`block ${shown ? 'rise' : ''}`} style={{ ['--d' as string]: `${j * 90}ms`, ...(wide ? { display: 'grid', gridTemplateColumns: `1fr ${tw * 1.8}px 1fr` } : {}) }}>
            <span className={wide ? 'text-right' : ''}>{l}</span>{' '}{wide && <span />}<span className={wide ? 'text-left' : ''}>{r}</span>
          </span>
        ))}
      </h2>

      {/* the bottle */}
      <div aria-hidden className="pointer-events-none absolute left-0 top-0 z-[5]"
        style={{ width: tw, transform: bottle, opacity: phase === 'out' && !back ? 0 : 1, transition: reduced ? 'none' : `transform ${T}ms ${ease}, opacity ${T / 2}ms` }}>
        <img key={s.id} src={s.bottle} alt="" width={375} height={900} className={`w-full ${phase === 'open' && i !== from.i ? (dir > 0 ? 'swap-r' : 'swap-l') : ''}`} />
      </div>

      {/* switch shade */}
      <div className={`transition-opacity duration-300 ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        {(['‹', '›'] as const).map((g, j) => (
          <button key={g} onClick={() => go(j ? 1 : -1)} aria-label={j ? 'Next shade' : 'Previous shade'}
            className={`pill absolute z-10 grid h-12 w-12 -translate-y-1/2 place-items-center text-2xl md:h-14 md:w-14 ${j ? 'right-3 md:right-10' : 'left-3 md:left-10'}`}
            style={{ top: cy }}>{g}</button>
        ))}
        <div className="absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-2" aria-hidden>
          <div className="flex gap-1.5">{shades.map((b, j) => <span key={b.id} className={`h-1.5 rounded-full transition-all duration-500 ${j === i ? 'w-7 bg-ink' : 'w-1.5 bg-ink/35'}`} />)}</div>
          <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-ink/50 md:hidden">Swipe for the next shade</p>
        </div>
      </div>
      <Lightbox idx={zoom} setIdx={setZoom} />
    </div>
  )
}
