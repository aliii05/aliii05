import { useEffect, useState } from 'react'
import { business, heroPhotos } from '../config/site'
import Photo from './Photo'
import Stars from './Stars'

/** Full-bleed hero: real client photos crossfading behind a giant wordmark. */
export default function Hero({ ready }: { ready: boolean }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (heroPhotos.length < 2) return
    const t = setInterval(() => setI((n) => (n + 1) % heroPhotos.length), 4500); return () => clearInterval(t)
  }, [])
  const d = (ms: number) => ({ ['--d' as string]: `${ms}ms` })
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-base">
      <a href="#gallery" aria-label="See our work" tabIndex={-1} className="absolute inset-0 block">
        {heroPhotos.map((g, n) => (
          <div key={g.src} className={`absolute inset-0 transition-opacity duration-[1800ms] ${n === i ? 'opacity-100' : 'opacity-0'}`}>
            <Photo src={g.src} alt={g.alt} eager={n === 0} sizes="100vw" className={`h-full w-full ${n === i ? 'kenburns' : ''}`} />
          </div>
        ))}
      </a>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-base/60 via-base/10 to-base" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-base/70 to-transparent" />

      {ready && (
        <div className="relative px-4 pb-8 pt-28 sm:px-8 md:pb-10">
          <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.2fr_.8fr] md:items-end">
            <div>
              <p className="eyebrow rise" style={d(80)}>Our work · Kalkallo</p>
              <h1 className="t-h1 rise mt-4 max-w-2xl" style={d(160)}>Beauty at your <span className="accent">fingertips.</span></h1>
              <p className="t-lede rise mt-5 max-w-md" style={d(260)}>
                Beautiful nails, personalised care and attention to every detail. Discover your next favourite nail design in Kalkallo.
              </p>
              <div className="rise mt-7 flex flex-col gap-3 sm:flex-row" style={d(360)}>
                <a href="#book" className="btn-dark">Book an Appointment <span aria-hidden>→</span></a>
                <a href="#services" className="btn-light">Explore Our Services</a>
              </div>
            </div>
            <a href="#reviews" className="pill rise flex w-fit items-center gap-4 px-5 py-3 md:justify-self-end" style={d(460)}>
              <span className="text-3xl font-extrabold tracking-tight">{business.rating.toFixed(1)}</span>
              <span className="text-[13px] leading-tight text-ink/70"><Stars className="text-accent" /><span className="mt-1 block">Google · {business.reviewsLabel} reviews</span></span>
            </a>
          </div>
          <p aria-hidden className="t-mega rise mx-auto mt-8 max-w-7xl select-none whitespace-nowrap" style={d(200)}>SNS Nails</p>
        </div>
      )}
      <div className="absolute bottom-4 right-4 z-10 flex gap-1.5 sm:right-8" aria-hidden>
        {heroPhotos.map((g, n) => <span key={g.src} className={`h-1 rounded-full transition-all duration-500 ${n === i ? 'w-6 bg-accent' : 'w-2 bg-ink/40'}`} />)}
      </div>
    </section>
  )
}
