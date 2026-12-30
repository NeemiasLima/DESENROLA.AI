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
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: reducedMotion ? true : 0.4, invalidateOnRefresh: true } })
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

/** Título: cada linha sobe de trás de uma aresta, como peça içada. Exige <Lines>. */
export function hoist(tl: gsap.core.Timeline, target: Element[], a: number, b: number | null, d = 0.02) {
  target.forEach((n, i) => tl.fromTo(n, { yPercent: 140 }, { yPercent: 0, duration: d, ease: 'power3.out', immediateRender: true }, a + i * d * 0.28))
  if (b !== null) tl.to(target, { yPercent: -140, duration: d * 0.8, ease: 'power2.in' }, b - d * 0.8)
}
/** Texto corrido e dados: descobertos na direção da leitura, sem deslocar nem esmaecer. */
export function wipe(tl: gsap.core.Timeline, target: gsap.TweenTarget, a: number, b: number | null, d = 0.016) {
  tl.fromTo(target, { clipPath: 'inset(0% 100% -20% 0%)', visibility: 'hidden' }, { clipPath: 'inset(0% 0% -20% 0%)', visibility: 'visible', duration: d, ease: 'power2.inOut' }, a)
  if (b !== null) tl.to(target, { clipPath: 'inset(0% 0% -20% 100%)', duration: d * 0.8, ease: 'power2.in' }, b - d * 0.8).set(target, { visibility: 'hidden' }, b)
}
/** Linhas de título com máscara própria. A quebra é decidida no texto, não pelo navegador. */
export function Lines({ of }: { of: readonly string[] }) {
  return <>{of.map((l) => <span key={l} className="ln"><span>{l}</span></span>)}</>
}

/** Revelação de conteúdo em fluxo normal. */
export function useReveal<T extends HTMLElement>(extra?: (q: gsap.utils.SelectorFunc, root: T) => void) {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (reducedMotion) return
    const el = ref.current!
    const ctx = gsap.context((self) => {
      const q = self.selector!
      q('[data-lines]').forEach((n: Element) => gsap.fromTo(n.querySelectorAll('.ln > span'), { yPercent: 140 }, { yPercent: 0, duration: 0.95, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 86%', once: true } }))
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
