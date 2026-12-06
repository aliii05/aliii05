import { useState } from 'react'
import { faqs, business } from '../config/site'

export default function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="section">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[.9fr_1.1fr]">
        <div data-reveal>
          <p className="eyebrow">Good to know</p>
          <h2 className="t-h2 mt-4">We answer your <span className="accent">questions</span></h2>
          <a href={`sms:${business.phone}`} className="btn-light mt-8">Ask us by text <span aria-hidden>→</span></a>
        </div>
        <ul className="border-t border-ink/15" data-reveal style={{ ['--d' as string]: '120ms' }}>
          {faqs.map((f, n) => {
            const on = open === n
            return (
              <li key={f.q} className="border-b border-ink/15">
                <h3>
                  <button className="flex w-full items-center gap-4 py-6 text-left" aria-expanded={on} onClick={() => setOpen(on ? -1 : n)}>
                    <span className="w-6 text-[11px] font-semibold text-rose">{String(n + 1).padStart(2, '0')}</span>
                    <span className="flex-1 text-[clamp(1.15rem,2.4vw,1.6rem)] font-semibold tracking-[-.02em]">{f.q}</span>
                    <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/25 transition duration-500 ${on ? 'rotate-45 bg-ink text-base' : ''}`}>+</span>
                  </button>
                </h3>
                <div className={`accordion ${on ? 'open' : ''}`}><div><p className="t-lede pb-6 pl-10 pr-12">{f.a}</p></div></div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
