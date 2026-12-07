import type { ReactNode } from 'react'

const INK = '#49332C'
/** Original line-art stickers: a thick white outline, then the coloured shape with an espresso line on top. */
function Sticker({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="-6 -6 76 76" className="h-full w-full drop-shadow-[0_6px_8px_rgba(73,51,44,.22)]" aria-hidden>
      <g stroke="#fff" strokeWidth="11" strokeLinejoin="round" strokeLinecap="round" fill="#fff">{children}</g>
      <g stroke={INK} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">{children}</g>
    </svg>
  )
}

export const stickers = [
  // sparkle
  <Sticker key="s"><path fill="#F6D6DC" d="M32 4C34 21 43 30 60 32 43 34 34 43 32 60 30 43 21 34 4 32 21 30 30 21 32 4Z" /></Sticker>,
  // heart
  <Sticker key="h"><path fill="#A9606F" d="M32 55C13 42 5 32 5 21 5 12 12 7 19 7c6 0 10 4 13 9 3-5 7-9 13-9 7 0 14 5 14 14 0 11-8 21-27 34Z" /></Sticker>,
  // gem
  <Sticker key="g"><path fill="#EEF1F6" d="M17 12h30l11 13-26 33L6 25Z" /><path fill="none" d="M6 25h52M24 12l-5 13 13 33 13-33-5-13" /></Sticker>,
  // polish brush
  <Sticker key="b"><g transform="rotate(-24 32 32)"><rect x="26" y="2" width="12" height="32" rx="3" fill={INK} /><path fill="#B4566A" d="M26.5 34h11l-1.5 17c-1 9-7 9-8 0Z" /></g></Sticker>,
  // nail file
  <Sticker key="f"><g transform="rotate(38 32 32)"><rect x="25" y="2" width="14" height="60" rx="7" fill="#E9AEB8" /><path fill="none" d="M29 14v36M35 14v36" strokeDasharray="1 5" /></g></Sticker>,
]
