import { useEffect, useRef, useState } from 'react'
import { GLYPHS, LOGO_W, solidPath } from '../data/logo'
import { goTo, gsap, lenis } from '../lib/scroll'
import { hasWebGL, reducedMotion } from '../lib/quality'
import { live, useUI } from '../lib/store'
import { groupProgress } from '../lib/progress'

/** O percentual é a fração de bytes realmente recebidos do grupo principal de recursos. */
export function Loader() {
  const entered = useUI((u) => u.entered)
  const [gone, setGone] = useState(false)
  const num = useRef<HTMLSpanElement>(null)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (gone) return
    document.documentElement.classList.add('locked')
    lenis?.stop()
    let shown = 0
    const f = () => {
      const p = hasWebGL ? groupProgress('core') : 1
      shown += (p - shown) * 0.2
      if (p - shown < 0.004) shown = p
      if (num.current) num.current.textContent = String(Math.round(shown * 100))
      root.current?.style.setProperty('--p', String(shown))
    }
    gsap.ticker.add(f)
    return () => { gsap.ticker.remove(f); document.documentElement.classList.remove('locked') }
  }, [gone])

  useEffect(() => {
    if (!entered) return
    const free = () => {
      setGone(true)
      lenis?.start()
      const id = location.hash.slice(1)
      if (id && id !== 'inicio' && document.getElementById(id)) requestAnimationFrame(() => goTo(id))
    }
    if (reducedMotion) { live.intro = 1; free(); return }
    const tl = gsap.timeline({ delay: 0.25 })
    tl.to('.ld-in', { autoAlpha: 0, y: -20, duration: 0.35, ease: 'power2.in' })
      .to('.ld-b i', { scaleY: 0, duration: 0.55, stagger: { each: 0.045, from: 'end' }, ease: 'power3.inOut' }, 0.25)
      .to(live, { intro: 1, duration: 3.1, ease: 'none' }, 0.45)
      .fromTo('.hero-copy h1, .hero-side, .nav', { opacity: 0 }, { opacity: 1, duration: 0.9, clearProps: 'opacity' }, 1.9)
      .add(free, 1.25)
    // a abertura não se repete ao voltar ao topo
    return () => { tl.kill(); live.intro = 1 }
  }, [entered])

  if (gone) return null
  return (
    <div className="ld" ref={root} role="progressbar" aria-label="Carregando a experiência" aria-valuemin={0} aria-valuemax={100}>
      <div className="ld-b" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
      <div className="ld-in">
        <svg viewBox={`0 -60 ${LOGO_W} 170`} aria-hidden="true">
          <defs><clipPath id="ld-c"><rect className="ld-fill" x="0" y="0" width={LOGO_W} height="100" /></clipPath></defs>
          <path className="ld-rope" d="M439 -60V0" />
          {GLYPHS.flatMap((g, i) => g.solids.map((s, j) => <path key={`o${i}${j}`} className="ld-line" d={solidPath(g, j)} fillRule="evenodd" />))}
          <g clipPath="url(#ld-c)">{GLYPHS.flatMap((g, i) => g.solids.map((s, j) => <path key={`f${i}${j}`} className={s.accent ? 'logo-accent' : 'logo-base'} d={solidPath(g, j)} fillRule="evenodd" />))}</g>
        </svg>
        <p><span ref={num}>0</span>%</p>
      </div>
    </div>
  )
}
