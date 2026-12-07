import { useCallback, useState } from 'react'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Services from './components/Services'
import Gallery from './components/Gallery'
import Reviews from './components/Reviews'
import Booking from './components/Booking'
import Contact from './components/Contact'
import Footer from './components/Footer'
import StickyBook from './components/StickyBook'
import Shades from './components/Shades'
import ShadeOpen from './components/ShadeOpen'
import Faq from './components/Faq'
import { Selection, useReveal } from './lib'


export default function App() {
  const [ready, setReady] = useState(false)
  const [sel, setSel] = useState<Selection>({})
  const done = useCallback(() => setReady(true), [])
  useReveal(ready)
  return (
    <div className="grain">
      <Loader onDone={done} />
      <Nav />
      <main>
        <Shades ready={ready} />
        <ShadeOpen />
        <Services sel={sel} setSel={setSel} />
        <Gallery />
        <Reviews />
        <Booking sel={sel} setSel={setSel} />
        <Contact />
        <Faq />
      </main>
      <Footer />
      <StickyBook />
    </div>
  )
}
