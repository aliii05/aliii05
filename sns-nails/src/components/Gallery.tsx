import { useState } from 'react'
import { gallery } from '../config/site'
import Photo from './Photo'
import Lightbox from './Lightbox'

export default function Gallery() {
  const [idx, setIdx] = useState<number | null>(null)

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

      <Lightbox idx={idx} setIdx={setIdx} />
    </section>
  )
}
