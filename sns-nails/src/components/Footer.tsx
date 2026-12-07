import { business, hours } from '../config/site'
import { fmtHour } from '../lib'
import Logo from './Logo'

export default function Footer() {
  const a = business.address
  return (
    <footer className="overflow-hidden px-4 pb-28 pt-16 sm:px-8 md:pb-10">
      <div className="mx-auto max-w-7xl">
        <Logo className="mx-auto block w-full max-w-[min(100%,880px)]" />
        <div className="mt-10 grid gap-8 text-sm sm:grid-cols-3">
          <div><p className="mb-3 font-semibold">Visit</p><p className="text-ink/70">{a.street}<br />{a.suburb} {a.state} {a.postcode}</p></div>
          <div><p className="mb-3 font-semibold">Explore</p>
            <ul className="space-y-1.5 text-ink/70">{[['Services', '#services'], ['Gallery', '#gallery'], ['Reviews', '#reviews'], ['Book', '#book'], ['FAQ', '#faq']].map(([l, h]) => <li key={h}><a href={h} className="hover:text-accent">{l}</a></li>)}</ul></div>
          <div><p className="mb-3 font-semibold">Contact</p>
            <p className="text-ink/70"><a href={`tel:${business.phone}`} className="hover:text-accent">{business.phoneDisplay}</a><br />Today: {(() => { const h = hours[new Date().getDay()]; return `${fmtHour(h.open)} – ${fmtHour(h.close)}` })()}</p></div>
        </div>
        <p className="mt-12 border-t border-ink/10 pt-6 text-xs text-ink/40">© {new Date().getFullYear()} {business.name} · Kalkallo, Melbourne</p>
      </div>
    </footer>
  )
}
