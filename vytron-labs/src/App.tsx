import { useEffect, useState } from 'react'
import { useBag } from './bag'
import { file } from './base'
import { BagDrawer } from './ui/BagDrawer'
import { Cave } from './ui/Cave'
import { Hero } from './ui/Hero'
import { ArrowUpRight } from './ui/icons'
import { Shop } from './ui/Shop'
import { Wordmark } from './ui/Wordmark'

const LINKS = [['#top', 'Products'], ['#whey', 'Whey'], ['#credits', 'Credits']] as const

export default function App() {
  const [bagOpen, setBagOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [away, setAway] = useState(false)
  const { count } = useBag()
  const openBag = () => { setMenu(false); setBagOpen(true) }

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

  useEffect(() => {
    if (!menu) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    document.documentElement.style.overflow = 'hidden'
    addEventListener('keydown', esc)
    return () => { document.documentElement.style.overflow = ''; removeEventListener('keydown', esc) }
  }, [menu])

  return (
    <>
      <a className="skip cap" href="#shop">Skip to the shop</a>
      <header className="top" data-away={away && !menu} data-menu={menu}>
        <a className="logo" href="#top" aria-label="VYTRON LABS, home" onClick={() => setMenu(false)}>
          <Wordmark />
          <span className="cap">Performance, engineered.</span>
        </a>
        <nav id="menu" aria-label="Main">
          {LINKS.map(([href, text]) => <a key={href} className="cap" href={href} onClick={() => setMenu(false)}>{text}</a>)}
          <a className="cap only-menu" href="#shop" onClick={() => setMenu(false)}>Get yours</a>
        </nav>
        <div className="top__end">
          {count > 0 && <button type="button" className="cap top__bag" onClick={openBag} aria-label={`Open bag, ${count} ${count === 1 ? 'item' : 'items'}`}>Bag ({count})</button>}
          <a className="box cap" href="#shop">Get yours<ArrowUpRight /></a>
          <button type="button" className="burger" aria-expanded={menu} aria-controls="menu" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}><i /><i /></button>
        </div>
      </header>
      <main>
        <Hero />
        <section id="whey" className="wall">
          <img src={file('worlds/wall.webp')} alt="" loading="lazy" />
          <h2>The work<em>behind it.</em></h2>
          <p>Designed for the work<br />behind every result.</p>
          <dl>
            <div><dd>148<small>mm</small></dd><dt className="cap">Wide</dt></div>
            <div><dd>231<small>mm</small></dd><dt className="cap">Tall</dt></div>
            <div><dd>One</dd><dt className="cap">Black tub</dt></div>
          </dl>
        </section>
        <Cave />
        <Shop onAdded={openBag} />
      </main>
      <footer id="credits" className="end">
        <Wordmark className="end__mark" />
        <dl>
          <div><dt className="cap">Design and development</dt><dd>NSL Studio</dd></div>
          <div><dt className="cap">In collaboration with</dt><dd>Publikkar</dd></div>
        </dl>
        <p>VYTRON LABS is a fictional brand made as a portfolio piece. Nothing here is for sale.</p>
      </footer>
      <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} />
    </>
  )
}
