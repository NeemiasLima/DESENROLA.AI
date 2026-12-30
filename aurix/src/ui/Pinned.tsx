import { useEffect, useRef, type ReactNode } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { reducedMotion } from '../lib/quality'
import { live, views, type ProgressKey } from '../lib/store'

interface Props {
  id: string
  k: ProgressKey
  /** duração em alturas de tela além da primeira */
  length: number
  label: string
  bg?: ReactNode
  children?: ReactNode
  className?: string
  view?: boolean
  /** monta a linha do tempo DOM na mesma escala 0–1 do progresso 3D */
  timeline?: (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, root: HTMLElement) => void
}

/** Seção fixada: fundo HTML (z0) · canvas (z1) · interface (z2), todos guiados pelo mesmo progresso. */
export function Pinned({ id, k, length, label, bg, children, className = '', view = true, timeline }: Props) {
  const root = useRef<HTMLElement>(null)
  const fg = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current!
    if (view) views.set(id, { id, el: fg.current!, key: k })
    const ctx = gsap.context((self) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: reducedMotion ? true : 0.65, invalidateOnRefresh: true } })
      tl.to(live, { [k]: 1, duration: 1 }, 0)
      timeline?.(tl, self.selector as gsap.utils.SelectorFunc, el)
      tl.set({}, {}, 1)
    }, el)
    return () => { ctx.revert(); views.delete(id); live[k] = 0 }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section id={id} ref={root} className={`pinned ${className}`} style={{ '--len': length } as React.CSSProperties} aria-label={label} tabIndex={-1}>
      <div className="pin pin-bg">{bg}</div>
      <div className="pin pin-fg" ref={fg}>{children}</div>
    </section>
  )
}

/** Entrada e saída padrão de um bloco de texto na linha do tempo. */
export function show(tl: gsap.core.Timeline, target: gsap.TweenTarget, a: number, b: number | null, d = 0.012) {
  tl.fromTo(target, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: d, ease: 'power2.out' }, a)
  if (b !== null) tl.to(target, { autoAlpha: 0, y: -22, duration: d, ease: 'power2.in' }, b - d)
}

/** Revelação de conteúdo em fluxo normal. */
export function useReveal<T extends HTMLElement>(extra?: (q: gsap.utils.SelectorFunc, root: T) => void) {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (reducedMotion) return
    const el = ref.current!
    const ctx = gsap.context((self) => {
      const q = self.selector!
      q('[data-rise]').forEach((n: Element) => gsap.fromTo(n, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } }))
      q('[data-mask]').forEach((n: Element) => gsap.fromTo(n, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', scrollTrigger: { trigger: n, start: 'top 82%', once: true } }))
      q('[data-drift]').forEach((n: Element) => gsap.fromTo(n, { yPercent: -7 }, { yPercent: 7, scrollTrigger: { trigger: n.parentElement!, start: 'top bottom', end: 'bottom top', scrub: true } }))
      q('[data-draw]').forEach((n: Element) => gsap.fromTo(n.querySelectorAll('[pathLength]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, stagger: 0.05, ease: 'power2.inOut', scrollTrigger: { trigger: n, start: 'top 78%', once: true } }))
      extra?.(q as gsap.utils.SelectorFunc, el)
    }, el)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return ref
}
export { ScrollTrigger }
