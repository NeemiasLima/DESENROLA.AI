import { useEffect, useState } from 'react'
import { useBag } from './bag'
import { file } from './base'
import { BagDrawer } from './ui/BagDrawer'
import { Cave } from './ui/Cave'
import { Hero } from './ui/Hero'
import { Mark } from './ui/Mark'
import { Shop } from './ui/Shop'

export default function App() {
  const [bagOpen, setBagOpen] = useState(false)
  const { count } = useBag()
  const openBag = () => setBagOpen(true)
  const [away, setAway] = useState(false)

  // the header leaves on the way down and returns on the way up
  useEffect(() => {
    let last = scrollY
    const onScroll = () => {
      const y = scrollY
      if (Math.abs(y - last) < 6) return
      setAway(y > last && y > innerHeight * 0.5)
      last = y
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <a className="skip" href="#shop">Skip to the shop</a>
      <header className="top" data-away={away}>
        <a className="logo" href="#top" aria-label="VYTRON LABS, home"><Mark /><span>VYTRON LABS</span></a>
        <nav aria-label="Main">
          <a href="#top">Products</a>
          <a href="#whey">Whey</a>
          <a href="#credits">Credits</a>
        </nav>
        <div className="top__end">
          <button type="button" className="link" onClick={openBag} aria-label={`Open bag, ${count} ${count === 1 ? 'item' : 'items'}`}>Bag{count > 0 && <b>{count}</b>}</button>
          <a className="btn btn--line" href="#shop">Get yours</a>
        </div>
      </header>
      <main>
        <Hero onAdded={openBag} />
        <section id="whey" className="wall">
          <img src={file('worlds/wall.webp')} alt="" loading="lazy" />
          <h2>Designed for the work behind every result.</h2>
        </section>
        <Cave />
        <Shop onAdded={openBag} />
      </main>
      <footer id="credits" className="end">
        <p className="end__sign">Performance, engineered.</p>
        <dl>
          <div><dt>Design and development</dt><dd>NSL Studio</dd></div>
          <div><dt>In collaboration with</dt><dd>Publikkar</dd></div>
        </dl>
        <p>VYTRON LABS is a fictional brand made as a portfolio piece. Nothing here is for sale.</p>
      </footer>
      <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} />
    </>
  )
}
