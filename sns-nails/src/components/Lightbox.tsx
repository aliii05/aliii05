import { useCallback, useEffect, useRef } from 'react'
import { gallery } from '../config/site'
import Photo from './Photo'

/** Full-screen viewer for the real client photos. Swipe, arrows or keys to browse; tap outside or Esc to close. */
export default function Lightbox({ idx, setIdx }: { idx: number | null; setIdx: (i: number | null) => void }) {
  const touch = useRef(0)
  const go = useCallback((d: number) => { if (idx !== null) setIdx((idx + d + gallery.length) % gallery.length) }, [idx, setIdx])
  useEffect(() => {
    if (idx === null) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setIdx(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    document.body.style.overflow = 'hidden'; window.addEventListener('keydown', k)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', k) }
  }, [idx, go, setIdx])
  if (idx === null) return null
  return (
    <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0E0A09] p-4 pb-20 md:pb-4"
      onClick={() => setIdx(null)} onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) }}>
      <Photo key={idx} src={gallery[idx].src} alt={gallery[idx].alt} eager sizes="100vw" className="zoom-in max-h-[78vh] w-auto md:max-h-[85vh] max-w-full rounded-2xl !object-contain" />
      <button className="absolute right-4 top-4 h-12 w-12 rounded-full bg-white/10 text-2xl text-white" aria-label="Close" onClick={() => setIdx(null)}>×</button>
      <button className="absolute bottom-4 left-4 h-12 w-12 md:bottom-auto md:left-3 md:top-1/2 md:-translate-y-1/2 rounded-full bg-white/10 text-2xl text-white" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); go(-1) }}>‹</button>
      <button className="absolute bottom-4 right-4 h-12 w-12 md:bottom-auto md:right-3 md:top-1/2 md:-translate-y-1/2 rounded-full bg-white/10 text-2xl text-white" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1) }}>›</button>
      <p className="absolute bottom-8 text-xs md:bottom-5 tracking-[.3em] text-white/60">{idx + 1} / {gallery.length}</p>
    </div>
  )
}
