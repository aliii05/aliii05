import { useCallback, useEffect, useRef, useState } from 'react'
import { gallery } from '../config/site'
import Photo from './Photo'

export default function Gallery() {
  const [idx, setIdx] = useState<number | null>(null)
  const touch = useRef(0)
  const go = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + gallery.length) % gallery.length)), [])
  useEffect(() => {
    if (idx === null) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setIdx(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    document.body.style.overflow = 'hidden'; window.addEventListener('keydown', k)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', k) }
  }, [idx, go])

  return (
    <section id="gallery" className="section">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end" data-reveal>
          <div>
            <p className="eyebrow">The gallery</p>
            <h2 className="t-h2 mt-4">Real nails, <span className="accent">real clients</span></h2>
          </div>
          <p className="t-lede max-w-sm">Genuine designs created in our Kalkallo studio.</p>
        </header>

        <div className="-mx-4 mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:-mx-8 sm:gap-5 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
          {gallery.map((g, i) => (
            <button key={g.src} onClick={() => setIdx(i)} data-reveal style={{ ['--d' as string]: `${i * 100}ms` }}
              className="group relative w-[78vw] max-w-[22rem] shrink-0 snap-center overflow-hidden rounded-[1.75rem] text-left sm:w-[46vw] lg:w-auto lg:max-w-none" aria-label={`View ${g.alt} full screen`}>
              <Photo src={g.src} alt={g.alt} sizes="(max-width: 1024px) 78vw, 33vw" className="aspect-[3/4] w-full transition duration-[1400ms] ease-out group-hover:scale-[1.06]" />
              <span className="absolute inset-0 bg-gradient-to-t from-base/70 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-4 text-[13px] font-semibold text-ink/90">{String(i + 1).padStart(2, '0')}</span>
              <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-accent text-base">↗</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink/40 lg:hidden" aria-hidden>Swipe to see more →</p>
      </div>

      {idx !== null && (
        <div role="dialog" aria-modal="true" aria-label="Gallery viewer" className="fixed inset-0 z-[90] flex items-center justify-center bg-black/95 p-4"
          onClick={() => setIdx(null)} onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) }}>
          <Photo key={idx} src={gallery[idx].src} alt={gallery[idx].alt} eager sizes="100vw" className="rise max-h-[85vh] w-auto max-w-full rounded-2xl !object-contain" />
          <button className="absolute right-4 top-4 h-12 w-12 rounded-full bg-white/10 text-2xl text-white" aria-label="Close" onClick={() => setIdx(null)}>×</button>
          <button className="absolute left-3 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 text-2xl text-white" aria-label="Previous" onClick={(e) => { e.stopPropagation(); go(-1) }}>‹</button>
          <button className="absolute right-3 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 text-2xl text-white" aria-label="Next" onClick={(e) => { e.stopPropagation(); go(1) }}>›</button>
          <p className="absolute bottom-5 text-xs tracking-[.3em] text-white/60">{idx + 1} / {gallery.length}</p>
        </div>
      )}
    </section>
  )
}
