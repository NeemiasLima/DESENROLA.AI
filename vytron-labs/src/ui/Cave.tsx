import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef } from 'react'
import { file } from '../base'

gsap.registerPlugin(ScrollTrigger)

/** Four copies of one ice arch at increasing depth: scrolling walks the camera through them. */
const DEPTH = [1, 2.3, 3.9, 5.8]

export function Cave() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { root.current!.dataset.flat = 'true'; return }
    const el = root.current!
    const arches = gsap.utils.toArray<HTMLElement>('.cave__arch', el)
    const q = gsap.utils.selector(el)
    const line = q('.neon path') as unknown as SVGPathElement[]
    line.forEach((l) => { const n = l.getTotalLength(); l.style.strokeDasharray = `${n}`; l.style.strokeDashoffset = `${n}` })
    const cl = (x: number) => Math.min(1, Math.max(0, x))
    const ss = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k) }

    const st = ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true,
      onUpdate: ({ progress: p }) => {
        // the mark is drawn first, then the walk begins
        const walk = ss(0.44, 0.90, p) * 5.6
        arches.forEach((a, i) => {
          const z = DEPTH[i] - walk
          const s = z > 0.08 ? 1.12 / z : 14
          a.style.transform = `translate3d(0,0,0) scale(${s.toFixed(4)})`
          a.style.opacity = String(ss(0.10, 0.34, z) * (i ? ss(0.40, 0.56, p) * Math.max(0.25, 1 - (z - 1) * 0.24) : 1))
          a.style.visibility = z > 0.08 ? 'visible' : 'hidden'
        })
        line.forEach((l, i) => { l.style.strokeDashoffset = String(l.getTotalLength() * (1 - ss(0.25 + i * 0.035, 0.38 + i * 0.035, p))) })
        const neon = q('.neon')[0] as HTMLElement
        neon.style.transform = `translate(-50%,-50%) scale(${(1 + walk * 0.85).toFixed(3)})`
        neon.style.opacity = String(1 - ss(0.50, 0.62, p))
        ;(q('.cave__say')[0] as HTMLElement).style.opacity = String(1 - ss(0.30, 0.42, p))
        const light = q('.cave__light')[0] as HTMLElement
        light.style.transform = `translate(-50%,-50%) scale(${(0.2 + ss(0.52, 0.92, p) * 3.4).toFixed(3)})`
        light.style.opacity = String(ss(0.50, 0.66, p))
        const end = q('.cave__end')[0] as HTMLElement
        end.style.opacity = String(ss(0.83, 0.95, p))
        end.style.transform = `scale(${(1.18 - 0.18 * ss(0.80, 1, p)).toFixed(4)})`
      },
    })
    return () => st.kill()
  }, [])

  return (
    <section ref={root} id="instinct" className="cave" aria-label="Through the ice">
      <div className="cave__stage">
        <div className="cave__light" />
        {DEPTH.map((_, i) => 3 - i).map((i) => (
          <img key={i} className={i ? 'cave__arch deep' : 'cave__arch'} style={{ zIndex: 4 - i }} src={file('worlds/cave.webp')} alt="" loading="lazy" />
        )).reverse()}
        <h2 className="cave__say">Trust the work.</h2>
        <svg className="neon" viewBox="-14 -14 288 178" aria-hidden="true">
          <path d="M0 0H62L118 110L98 150H77Z" />
          <path d="M260 0H198L128 137L134.600 150H183Z" />
          <path d="M20 12H54L104 110L92 137H84Z" className="thin" />
          <path d="M240 12H206L141 137H175Z" className="thin" />
        </svg>
        <div className="cave__end">
          <img src={file('worlds/finale.webp')} alt="VYTRON WHEY tub standing on frozen rock, surrounded by ice crystals." loading="lazy" />
        </div>
      </div>
    </section>
  )
}
