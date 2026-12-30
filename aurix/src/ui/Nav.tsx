import { useEffect, useRef, useState } from 'react'
import { NAV } from '../data/content'
import { goTo, gsap, lenis } from '../lib/scroll'
import { live, setUI, useUI } from '../lib/store'
import { at } from '../data/journey'
import { Logo } from './Logo'

type Theme = 'dark' | 'light' | 'orange'
/** Cor da interface conforme o que está de fato atrás dela (dark = fundo escuro). */
const THEMES: [string, string, Theme | (() => Theme)][] = [
  ['inicio', 'inicio', () => { const p = live.journey; return (p > at('manifest', 0.07) && p < at('gate', 0.16)) || (p > at('terreno', 0.2) && p < at('fundacao', 0.7)) || (p > at('acabamento', 0.32) && p < at('interior', 0.3)) ? 'light' : 'dark' }],
  ['equipe', '', 'light'],
  ['equipamentos', 'equipamentos', () => (live.machines < 0.09 ? 'orange' : live.machines > 0.32 && live.machines < 0.655 ? 'dark' : 'light')],
  ['logistica', 'equipamentos', 'dark'],
  ['engenharia', 'engenharia', () => { const r = document.querySelector('.eng-2')?.getBoundingClientRect(); return r && r.left < 60 && r.right > innerWidth * 0.5 ? 'orange' : 'dark' }],
  ['servicos', 'servicos', 'light'],
  ['projetos', 'projetos', 'dark'],
  ['aurix', 'aurix', 'light'],
  ['encerramento', 'aurix', 'dark'],
  ['contato', 'contato', 'orange'],
]

export function Nav() {
  const theme = useUI((u) => u.theme)
  const section = useUI((u) => u.section)
  const solid = useUI((u) => u.solid)
  const plate = useUI((u) => u.plate)
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLElement>(null)
  const btn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let n = 0
    const f = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      bar.current?.style.setProperty('--sp', String(max > 0 ? scrollY / max : 0))
      if (n++ % 6) return
      for (const [id, nav, t] of THEMES) {
        const r = document.getElementById(id)?.getBoundingClientRect()
        if (r && r.top <= 40 && r.bottom > 40) { setUI({ theme: typeof t === 'function' ? t() : t, section: nav, plate: id === 'inicio' && live.journey > at('manifest', 0.72) && live.journey < at('gate', 0.16), solid: id === 'servicos' || id === 'aurix' || id === 'contato' }); break }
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
    <header ref={bar} className={`nav ${open ? 'open' : ''}`} data-theme={open ? 'dark' : theme} data-solid={solid || undefined} data-plate={plate || undefined}>
      <a href="#inicio" className="nav-logo" onClick={(e) => go(e, 'inicio')} aria-label="AURIX, voltar ao início"><Logo title="" /></a>
      <nav id="menu" aria-label="Principal">
        {NAV.map(([id, t]) => <a key={id} href={`#${id}`} aria-current={section === id ? 'true' : undefined} className={id === 'contato' ? 'nav-cta' : ''} onClick={(e) => go(e, id)}>{t}</a>)}
      </nav>
      <button ref={btn} type="button" className="nav-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><span className="sr">{open ? 'Fechar menu' : 'Abrir menu'}</span><i /><i /></button>
      <span className="nav-bar" aria-hidden="true" />
    </header>
  )
}
