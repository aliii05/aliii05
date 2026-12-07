import { useEffect, useState } from 'react'
import Logo from './Logo'
import { business } from '../config/site'

const links = [['Home', '/'], ['Services', '/services'], ['Gallery', '/gallery'], ['Visit & FAQ', '/visit']]

/** Floating pill navigation. */
export default function Nav({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <nav aria-label="Main" className="pill mx-auto flex h-14 max-w-7xl items-center justify-between bg-base/60 pl-4 pr-2">
        <a href="/" aria-label="SNS Nails home" className="w-20"><Logo /></a>
        <ul className="hidden items-center gap-8 text-[14px] font-medium md:flex">
          {links.map(([l, h]) => <li key={h}><a href={h} aria-current={path === h ? 'page' : undefined} className={`transition hover:text-accent ${path === h ? 'text-accent' : 'text-ink/80'}`}>{l}</a></li>)}
        </ul>
        <a href="/book" className="btn-dark hidden !min-h-[40px] !py-2 md:inline-flex">Book appointment <span aria-hidden>→</span></a>
        <button className="relative grid h-10 w-10 place-items-center rounded-full bg-accent md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className={`absolute h-[1.5px] w-4 bg-base transition duration-300 ${open ? 'rotate-45' : '-translate-y-[3px]'}`} />
          <span className={`absolute h-[1.5px] w-4 bg-base transition duration-300 ${open ? '-rotate-45' : 'translate-y-[3px]'}`} />
        </button>
      </nav>
      <div className={`fixed inset-x-3 top-[4.5rem] overflow-hidden rounded-3xl border border-ink/10 bg-base/95 backdrop-blur-xl transition-all duration-500 md:hidden ${open ? 'max-h-[80vh] opacity-100' : 'pointer-events-none max-h-0 opacity-0'}`}>
        <ul className="flex flex-col gap-1 p-6">
          {[...links, ['Book appointment', '/book']].map(([l, h]) => (
            <li key={h}><a href={h} onClick={() => setOpen(false)} className="block py-2 text-3xl font-extrabold tracking-tight">{l}</a></li>
          ))}
          <li className="mt-4"><a href={`tel:${business.phone}`} className="text-accent">{business.phoneDisplay}</a></li>
        </ul>
      </div>
    </header>
  )
}
