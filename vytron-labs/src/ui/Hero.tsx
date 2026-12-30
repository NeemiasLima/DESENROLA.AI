import gsap from 'gsap'
import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { file } from '../base'
import { money, PRODUCTS, two } from '../products'
import { detectQuality } from '../scene/quality'
import { buildReveal, END, OPEN, START } from '../scene/reveal'
import type { SceneControls } from '../scene/Stage3D'
import { ArrowDown, ArrowRight, ArrowUpRight, Replay } from './icons'

const Stage3D = lazy(() => import('../scene/Stage3D'))

class Guard extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { dead: false }
  static getDerivedStateFromError() { return { dead: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.dead ? null : this.props.children }
}

const params = new URLSearchParams(location.search)
/** ?still=3.8 freezes the opening at that second, ?product=2 picks a product. For art direction and regression shots. */
const still = params.has('still') ? Number(params.get('still')) : null
const first = Math.min(3, Math.max(0, Number(params.get('product') ?? 0) || 0))

export function Hero() {
  const quality = useMemo(detectQuality, [])
  const reduced = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const flat = quality.tier === 'none'
  const controls = useMemo<SceneControls>(() => ({
    reveal: { ...(reduced ? END : START) }, still: reduced || still !== null, from: first, to: first, swap: 0, flash: null, burst: 0, pointer: { x: 0, y: 0 },
  }), [reduced])
  const [state, setState] = useState<'loading' | 'ready' | 'image'>(flat ? 'image' : 'loading')
  const [open, setOpen] = useState(flat || reduced)
  const [product, setProduct] = useState(first)
  const [visible, setVisible] = useState(true)
  const root = useRef<HTMLElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const swap = useRef<gsap.core.Tween | null>(null)
  const fail = useCallback(() => { setState('image'); setOpen(true) }, [])

  useEffect(() => {
    if (state !== 'ready' || reduced) return
    const flicker = gsap.timeline({ paused: true })
    // touch: the label cycles through the range once
    ;[1, 2, 3, null].forEach((i, n) => flicker.call(() => { controls.flash = i }, undefined, n * 0.17))
    const t = buildReveal(controls.reveal, {
      touch: () => void flicker.restart(),
      open: () => setOpen(true),
      land: () => void gsap.fromTo(controls, { burst: 0.001 }, { burst: 1, duration: 1.5, ease: 'power1.out' }),
    })
    tl.current = t
    if (still !== null) {
      const seek = (at: number) => { t.seek(at, true); setOpen(at >= OPEN); controls.redraw?.() }
      seek(still)
      Object.assign(window, { vytronSeek: seek }) // only in ?still mode: scrub the opening from the console or a recorder
    } else if (scrollY > innerHeight * 0.6) t.progress(1) // arrived further down the page: nothing to introduce
    else t.play()
    return () => { t.kill(); flicker.kill() }
  }, [state, reduced, controls])

  // scrolling early speeds the opening up instead of blocking the page
  useEffect(() => {
    if (reduced || still !== null) return
    const hurry = () => { if (scrollY > 40 && tl.current && tl.current.progress() < 1) tl.current.timeScale(3.5) }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(root.current!)
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      controls.pointer.x = (e.clientX / innerWidth) * 2 - 1
      controls.pointer.y = 1 - (e.clientY / innerHeight) * 2
    }
    addEventListener('scroll', hurry, { passive: true })
    addEventListener('pointermove', move, { passive: true })
    return () => { io.disconnect(); removeEventListener('scroll', hurry); removeEventListener('pointermove', move) }
  }, [reduced, controls])

  const pick = (i: number) => {
    if (i === product) return
    setProduct(i)
    if (swap.current?.isActive()) { swap.current.kill(); controls.from = controls.to }
    controls.to = i
    controls.swap = 0
    const done = () => { controls.from = i; controls.swap = 0; controls.redraw?.() }
    if (controls.still || flat) return done()
    swap.current = gsap.to(controls, { swap: 1, duration: 1.15, ease: 'power2.inOut', onComplete: done })
  }

  const replay = () => {
    scrollTo({ top: 0, behavior: 'smooth' })
    setOpen(false)
    controls.burst = 0
    tl.current?.timeScale(1).restart()
  }

  const p = PRODUCTS[product]
  return (
    <section ref={root} id="top" className="hero" data-state={state} data-open={open} style={{ '--accent': p.accent, '--tint': p.tint, '--at': product } as CSSProperties}>
      <div
        className="hero__scene"
        role="img"
        aria-label={`A slim arm reaches in from the left and touches a black tub of VYTRON ${p.name}. The arm grows muscular, then the tub lands on a rock in the ${p.name} environment.`}
      >
        {state === 'image' ? (
          <img className="hero__flat" src={file(`worlds/${p.id}.webp`)} alt="" />
        ) : (
          <Guard onFail={fail}>
            <Suspense fallback={null}>
              <Stage3D quality={quality} controls={controls} active={visible || state === 'loading'} onReady={() => setState('ready')} onFail={fail} />
            </Suspense>
          </Guard>
        )}
      </div>
      <div className="hero__load" role="status">{state === 'loading' && <span>Loading</span>}</div>

      <div className="hero__ui">
        <p className="hero__range cap">The Vytron range</p>
        <p className="hero__count cap">01 — 04 / Choose your product</p>
        <h1 key={p.id} className="in">Vytron<em>{p.name}</em></h1>
        <div key={`${p.id}-l`} className="hero__line in">
          <p className="cap">{two(product + 1)} / {p.kind}</p>
          <p className="hero__say">{p.line[0]}<br />{p.line[1]}</p>
          <p>{p.kind} powder<br />{money(p.price)}, demo price</p>
        </div>
        <a key={`${p.id}-r`} className="hero__card in" href="#shop">
          <span className="cap">{p.code}</span>
          <strong>Vytron<br />{p.name}</strong>
          <span className="cap">See it in the shop</span>
        </a>

        <div className="picker">
          <div className="picker__row" role="group" aria-label="Choose a product">
            {PRODUCTS.map((x, i) => (
              <button key={x.id} type="button" className="cap" aria-pressed={i === product} onClick={() => pick(i)} style={{ '--dot': x.accent } as CSSProperties}>
                <span className="picker__n">{two(i + 1)}</span><i aria-hidden="true" /><span>{x.name}</span><ArrowUpRight />
              </button>
            ))}
          </div>
          <div className="picker__foot">
            <span className="cap">Four products. One black tub.</span>
            {product === 0
              ? <a className="cap" href="#whey">Explore whey<ArrowDown /></a>
              : <button type="button" className="cap" onClick={() => pick((product + 1) % 4)}>Next product<ArrowRight /></button>}
            {!reduced && state === 'ready' ? <button type="button" className="cap" onClick={replay}>Replay intro<Replay /></button> : <span />}
          </div>
        </div>
        <span className="hero__bar" aria-hidden="true" />
      </div>
    </section>
  )
}
