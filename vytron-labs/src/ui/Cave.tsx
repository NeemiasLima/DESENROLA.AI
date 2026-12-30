import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef } from 'react'
import { file } from '../base'
import { BULL } from './bull'

gsap.registerPlugin(ScrollTrigger)

const FRAMES = 28
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const linear = (a: number, b: number, x: number) => clamp((x - a) / (b - a))
const ramp = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }

export function Cave() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.dataset.flat = 'true'; return }
    const $ = <T extends Element>(s: string) => el.querySelector<T>(s)!
    const arch = $<HTMLElement>('.cave__arch'), say = $<HTMLElement>('.cave__say'), bull = $<SVGElement>('.bull')
    const end = $<HTMLElement>('.cave__end'), canvas = $<HTMLCanvasElement>('canvas'), ctx = canvas.getContext('2d')!
    const strokes = BULL.flatMap((g, i) => [...el.querySelectorAll<SVGPathElement>(`[data-g="${i}"]`)].map((p) => ({ p, from: g.from, len: p.getTotalLength() })))
    strokes.forEach(({ p, len }) => { p.style.strokeDasharray = `${len} ${len}` })

    // tunnel flight: pre-rendered camera move, one image per step, requested when the section gets close
    const step = innerWidth < 821 ? 2 : 1
    const film: HTMLImageElement[] = []
    let shown = -1, p = 0
    const load = () => {
      if (film.length) return
      for (let i = 0; i < FRAMES; i += step) {
        const im = new Image()
        im.onload = () => paint(true)
        im.src = file(`tunnel/${String(i).padStart(2, '0')}.webp`)
        film.push(im)
      }
    }
    const paint = (force = false) => {
      const at = linear(0.50, 0.87, p) * (film.length - 1)
      const im = film[Math.round(at)]
      if (!im?.complete || !im.naturalWidth || (Math.abs(at - shown) < 0.02 && !force)) return
      const speed = Math.min(1, Math.abs(at - shown) * 0.7)
      shown = at
      const w = canvas.width, h = canvas.height
      // between two rendered steps the current one keeps growing; extra passes blur outwards with scroll speed
      const zoom = 1.04 + (at - Math.round(at) + 0.5) * 0.09
      const passes = speed > 0.12 ? 5 : 1
      for (let i = 0; i < passes; i++) {
        const s = Math.max(w / im.width, h / im.height) * zoom * (1 + i * 0.022 * speed)
        ctx.globalAlpha = 1 / (i + 1)
        ctx.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s)
      }
      ctx.globalAlpha = 1
    }
    const fit = () => {
      const r = Math.min(devicePixelRatio, 1.5)
      canvas.width = Math.round(canvas.clientWidth * r); canvas.height = Math.round(canvas.clientHeight * r)
      paint(true)
    }

    const st = ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true,
      onUpdate: (s) => {
        p = s.progress
        const draw = clamp((p - 0.20) / 0.17)
        strokes.forEach(({ p: path, from, len }) => {
          const k = ramp(from, from + 0.30, draw)
          path.style.strokeDashoffset = String(len * (1 - k))
          path.style.opacity = k > 0.001 ? '1' : '0'
          if (path.dataset.fill) path.style.fillOpacity = String(k)
        })
        const away = ramp(0.40, 0.48, p)
        bull.style.transform = `translate(-50%, ${(-50 + away * 26).toFixed(2)}%) scale(${(1 - away * 0.42).toFixed(4)})`
        bull.style.opacity = String(1 - ramp(0.44, 0.50, p))
        say.style.opacity = String(1 - ramp(0.17, 0.24, p))
        say.style.transform = `translateY(${(-60 * ramp(0.14, 0.26, p)).toFixed(1)}px)`
        const through = ramp(0.42, 0.56, p)
        arch.style.transform = `scale(${(1 + through * through * 3.4).toFixed(4)})`
        arch.style.opacity = String(1 - ramp(0.50, 0.56, p))
        canvas.style.opacity = String(ramp(0.47, 0.55, p))
        paint()
        const out = ramp(0.84, 0.92, p)
        end.style.opacity = String(out)
        end.style.filter = `brightness(${(2.4 - 1.4 * ramp(0.85, 0.96, p)).toFixed(3)})`
        end.style.transform = `scale(${(1.16 - 0.16 * ramp(0.83, 1, p)).toFixed(4)})`
      },
    })
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); near.disconnect() } }, { rootMargin: '150% 0px' })
    near.observe(el)
    fit()
    addEventListener('resize', fit)
    return () => { st.kill(); near.disconnect(); removeEventListener('resize', fit) }
  }, [])

  return (
    <section ref={root} className="cave">
      <div className="cave__stage">
        <canvas aria-hidden="true" />
        <svg className="bull" viewBox="40 40 520 590" role="img" aria-label="Neon outline of a bull's head">
          {BULL.map((g, i) => g.paths.map((d) => <path key={d} d={d} data-g={i} data-fill={i === 0 || undefined} />))}
        </svg>
        <img className="cave__arch" src={file('worlds/cave.webp')} alt="" loading="lazy" />
        <h2 className="cave__say"><small className="cap">It was here first</small>Hold<br />your ground.</h2>
        <div className="cave__end">
          <img src={file('worlds/finale.webp')} alt="VYTRON WHEY tub on frozen rock among ice ferns" loading="lazy" />
        </div>
      </div>
    </section>
  )
}
