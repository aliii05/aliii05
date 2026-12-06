import { useEffect, useRef, useState } from 'react'
import { statements } from '../config/site'

/** Large statement lines that light up one by one as they pass the middle of the screen. */
export default function Statement() {
  const refs = useRef<(HTMLParagraphElement | null)[]>([])
  const [lit, setLit] = useState<boolean[]>(statements.map(() => false))
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const n = Number((e.target as HTMLElement).dataset.n)
      setLit((l) => (l[n] === e.isIntersecting ? l : l.map((v, k) => (k === n ? e.isIntersecting : v))))
    }), { rootMargin: '-38% 0px -38% 0px' })
    refs.current.forEach((el) => el && io.observe(el)); return () => io.disconnect()
  }, [])
  return (
    <section aria-label="What we care about" className="px-4 py-[22vh] text-center sm:px-8">
      {statements.map((s, n) => (
        <p key={s} data-n={n} ref={(el) => { refs.current[n] = el }}
          className={`h-display text-[clamp(2.4rem,8vw,6.5rem)] transition-colors duration-700 ${lit[n] ? 'text-ink' : 'text-ink/15'}`}>{s}</p>
      ))}
    </section>
  )
}
