import { useEffect, useRef, useState } from 'react'
import { NAV } from '../data/content'
import { goTo, gsap, lenis } from '../lib/scroll'
import { setUI, useUI } from '../lib/store'
import { Logo } from './Logo'

/** seção do documento → item do menu */
const SPOTS: [string, string][] = [['inicio', 'inicio'], ['equipe', 'inicio'], ['equipamentos', 'equipamentos'], ['logistica', 'equipamentos'], ['engenharia', 'engenharia'], ['servicos', 'servicos'], ['projetos', 'projetos'], ['aurix', 'aurix'], ['encerramento', 'aurix'], ['contato', 'contato'], ['publikkar', 'contato']]

export function Nav() {
  const section = useUI((u) => u.section)
  const mode = useUI((u) => u.bar)
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLElement>(null)
  const btn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let n = 0
    let turn = scrollY // ponto em que a rolagem mudou de sentido
    let last = scrollY
    let dir = 0
    const f = () => {
      const y = scrollY
      const d = Math.sign(y - last)
      if (d && d !== dir) { dir = d; turn = last }
      // salto por âncora ou atalho: o menu fica à mostra para confirmar onde se chegou
      const jump = Math.abs(y - last) > innerHeight * 0.9
      if (y < innerHeight * 0.35) setUI({ bar: 'clear' })
      else if (jump) setUI({ bar: 'solid' })
      else if (dir > 0 && y - turn > 90) setUI({ bar: 'hidden' })
      else if (dir < 0 && turn - y > 30) setUI({ bar: 'solid' })
      if (jump) { turn = y; dir = 0 }
      last = y
      if (n++ % 6) return
      const max = document.documentElement.scrollHeight - innerHeight
      bar.current?.style.setProperty('--sp', String(max > 0 ? y / max : 0))
      for (const [id, nav] of SPOTS) {
        const r = document.getElementById(id)?.getBoundingClientRect()
        if (r && r.top <= 40 && r.bottom > 40) { setUI({ section: nav }); break }
      }
    }
    gsap.ticker.add(f)
    return () => gsap.ticker.remove(f)
  }, [])

  useEffect(() => {
    if (!open) return
    lenis?.stop()
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    addEventListener('keydown', esc)
    return () => { removeEventListener('keydown', esc); lenis?.start() }
  }, [open])

  const go = (e: React.MouseEvent, id: string) => { e.preventDefault(); setOpen(false); requestAnimationFrame(() => goTo(id)) }
  return (
    <header ref={bar} className={`nav ${open ? 'open' : ''}`} data-bar={mode}>
      <a href="#inicio" className="nav-logo" onClick={(e) => go(e, 'inicio')} aria-label="AURIX, voltar ao início"><Logo title="" /></a>
      <nav id="menu" aria-label="Principal">
        {NAV.map(([id, t]) => <a key={id} href={`#${id}`} aria-current={section === id ? 'true' : undefined} className={id === 'contato' ? 'nav-cta' : ''} onClick={(e) => go(e, id)}>{t}</a>)}
      </nav>
      <button ref={btn} type="button" className="nav-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><span className="sr">{open ? 'Fechar menu' : 'Abrir menu'}</span><i /><i /></button>
      <span className="nav-bar" aria-hidden="true" />
    </header>
  )
}
