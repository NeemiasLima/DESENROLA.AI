import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { reducedMotion } from './quality'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
gsap.defaults({ ease: 'none' })

export let lenis: Lenis | null = null

/** Lenis e ScrollTrigger compartilham o mesmo relógio (gsap.ticker), sem dois laços concorrentes. */
export function startScroll() {
  if (reducedMotion) return () => undefined
  const l = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, touchMultiplier: 1.4, anchors: false })
  lenis = l
  l.on('scroll', ScrollTrigger.update)
  const tick = (t: number) => l.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => { gsap.ticker.remove(tick); l.destroy(); lenis = null }
}

export function jumpTo(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
  else window.scrollTo(0, y)
  ScrollTrigger.update()
}

/** Navegação por seção: cortina rápida em vez de atravessar a página inteira rolando. */
export function goTo(id: string, frac = 0) {
  const el = document.getElementById(id)
  if (!el) return
  const y = el.getBoundingClientRect().top + scrollY + frac * Math.max(0, el.offsetHeight - innerHeight)
  const done = () => { el.focus({ preventScroll: true }); history.replaceState(null, '', '#' + id) }
  const cur = document.querySelector<HTMLElement>('.curtain')
  if (reducedMotion || !cur || Math.abs(y - scrollY) < innerHeight * 1.2) {
    if (lenis && !reducedMotion) lenis.scrollTo(y, { duration: 1.1 })
    else jumpTo(y)
    done()
    return
  }
  // chapa em diagonal: entra pela esquerda, cobre, sai pela direita
  const poly = (a: number, b: number) => `polygon(${a}% 0%, ${b}% 0%, ${b - 22}% 100%, ${a - 22}% 100%)`
  gsap.timeline()
    .set(cur, { autoAlpha: 1 })
    .fromTo(cur, { clipPath: poly(0, 0) }, { clipPath: poly(0, 122), duration: 0.42, ease: 'power3.inOut' })
    .add(() => { jumpTo(y); done() })
    .to({}, { duration: 0.25 })
    .to(cur, { clipPath: poly(122, 122), duration: 0.48, ease: 'power3.inOut' })
    .set(cur, { autoAlpha: 0 })
}
if (import.meta.env.DEV) Object.assign(window, { __jump: jumpTo })

export { gsap, ScrollTrigger }
