import { useEffect, useState } from 'react'
import Logo from './Logo'
import { business } from '../config/site'

const links = [['Services', '#services'], ['Gallery', '#gallery'], ['Reviews', '#reviews'], ['Questions', '#faq'], ['Visit', '#visit']]

/** Floating pill navigation. */
export default function Nav() {
  const [open, setOpen] = useState(false)
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-base via-base/95 to-base/0 px-3 pb-3 pt-3 sm:px-6 md:bg-none md:pb-0">
      <nav aria-label="Main" className="pill mx-auto flex h-14 max-w-7xl items-center justify-between bg-base/60 pl-4 pr-2">
        <a href="#top" aria-label="SNS Nails home" className="w-20"><Logo /></a>
        <ul className="hidden items-center gap-8 text-[14px] font-medium md:flex">
          {links.map(([l, h]) => <li key={h}><a href={h} className="text-ink/80 transition hover:text-accent">{l}</a></li>)}
        </ul>
        <a href="#book" className="btn-dark hidden !min-h-[40px] !py-2 md:inline-flex">Book with us <span aria-hidden>→</span></a>
        <button className="relative grid h-10 w-10 place-items-center rounded-full bg-accent md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className={`absolute h-[1.5px] w-4 bg-base transition duration-300 ${open ? 'rotate-45' : '-translate-y-[3px]'}`} />
          <span className={`absolute h-[1.5px] w-4 bg-base transition duration-300 ${open ? '-rotate-45' : 'translate-y-[3px]'}`} />
        </button>
      </nav>
      {/* quick links (phones): always visible, swipeable */}
      <ul className={`mx-auto mt-2 flex max-w-7xl gap-2 overflow-x-auto pb-1 [scrollbar-width:none] md:hidden ${open ? 'invisible' : ''}`} aria-label="Quick links">
        {[['Gallery', '#gallery'], ['Book with us', '#book'], ['Services', '#services'], ['Reviews', '#reviews'], ['Visit', '#visit'], ['FAQ', '#faq']].map(([l, h]) => (
          <li key={h} className="shrink-0"><a href={h} className={`block rounded-full px-4 py-2 text-[13px] font-semibold backdrop-blur-xl ${h === '#book' ? 'bg-accent !text-[13px] text-base' : 'border border-ink/10 bg-base/70 text-ink/85'}`}>{l}</a></li>
        ))}
      </ul>
      <div className={`fixed inset-x-3 top-[4.5rem] overflow-hidden rounded-3xl border border-ink/10 bg-base/95 backdrop-blur-xl transition-all duration-500 md:hidden ${open ? 'max-h-[80vh] opacity-100' : 'pointer-events-none max-h-0 opacity-0'}`}>
        <ul className="flex flex-col gap-1 p-6">
          {[...links, ['Book appointment', '#book']].map(([l, h]) => (
            <li key={h}><a href={h} onClick={() => setOpen(false)} className="block py-1 font-flourish text-5xl">{l}</a></li>
          ))}
          <li className="mt-4"><a href={`tel:${business.phone}`} className="text-accent">{business.phoneDisplay}</a></li>
        </ul>
      </div>
    </header>
  )
}
