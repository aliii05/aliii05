import { useEffect, useState } from 'react'
import { business, reviews } from '../config/site'
import { useReducedMotion } from '../lib'
import Stars from './Stars'

export default function Reviews() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (paused || reduced) return
    const t = setTimeout(() => setI((n) => (n + 1) % reviews.length), 6500); return () => clearTimeout(t)
  }, [i, paused, reduced])
  const go = (d: number) => setI((n) => (n + d + reviews.length) % reviews.length)

  return (
    <section id="reviews" className="section overflow-hidden text-ink">
      <div className="relative mx-auto max-w-4xl text-center">
        <div data-reveal>
          <p className="eyebrow !text-accent">Kind words</p>
          <div className="mt-6 flex items-center justify-center gap-5">
            <span className="num text-7xl sm:text-8xl">{business.rating.toFixed(1)}</span>
            <span className="text-left text-sm text-ink/70"><Stars className="text-accent" /><span className="mt-1 block">on Google<br />from {business.reviewsLabel} reviews</span></span>
          </div>
        </div>

        <div className="relative mt-14 min-h-[260px] sm:min-h-[220px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-live="polite" aria-roledescription="carousel">
          {reviews.map((r, n) => (
            <figure key={r.name} aria-hidden={n !== i} className={`absolute inset-0 transition-[opacity,transform,visibility] duration-1000 ${n === i ? 'visible opacity-100' : 'pointer-events-none invisible translate-y-4 opacity-0'}`}>
              <blockquote className="font-normal text-[clamp(1.25rem,2.8vw,2rem)] leading-snug">“{r.text}”</blockquote>
              <figcaption className="mt-8 text-lg font-semibold text-accent">{r.name}</figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-10 flex items-center justify-center gap-6">
          <button className="h-12 w-12 shrink-0 rounded-full border border-ink/20 transition hover:bg-ink hover:text-base" onClick={() => go(-1)} aria-label="Previous review">‹</button>
          <div className="flex gap-2">
            {reviews.map((r, n) => (
              <button key={r.name} onClick={() => setI(n)} aria-label={`Review from ${r.name}`} className="grid h-6 w-6 place-items-center">
                <span className={`block h-1.5 rounded-full transition-all duration-500 ${n === i ? 'w-6 bg-accent' : 'w-1.5 bg-ink/30'}`} />
              </button>
            ))}
          </div>
          <button className="h-12 w-12 shrink-0 rounded-full border border-ink/20 transition hover:bg-ink hover:text-base" onClick={() => go(1)} aria-label="Next review">›</button>
        </div>
      </div>
    </section>
  )
}
