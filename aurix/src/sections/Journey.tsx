import { useEffect, useRef } from 'react'
import { Pinned, show } from '../ui/Pinned'
import { BeamSection } from '../ui/drawings'
import { Logo } from '../ui/Logo'
import { FINISH, STAGES } from '../data/content'
import { at, local, range, TOTAL } from '../data/journey'
import { gsap, goTo } from '../lib/scroll'
import { live, useUI } from '../lib/store'
import { clamp, lerp, seg } from '../lib/math'
import { hasWebGL } from '../lib/quality'

const STILL = [['hero', 0, at('manifest', 0.2)], ['manifest', at('manifest', 0.2), at('manifest', 0.76)], ['estrada', at('manifest', 0.76), at('gate', 0.9)], ['terreno', at('gate', 0.9), at('fundacao', 0.1)], ['fundacao', at('fundacao', 0.1), at('estrutura', 0.1)], ['estrutura', at('estrutura', 0.1), at('equipe', 0)], ['equipe', at('equipe', 0), at('fachada', 0.1)], ['fachada', at('fachada', 0.1), at('fachada', 0.9)], ['entrega', at('fachada', 0.9), at('aproximacao', 0.7)], ['obra', at('aproximacao', 0.7), at('acabamento', 0.25)], ['acabamento', at('acabamento', 0.25), at('acabamento', 0.8)], ['interior', at('acabamento', 0.8), 1.01]] as const

/** Alternativa composta com renders dos mesmos modelos, para quando não há WebGL. */
function Stills() {
  return <>{STILL.map(([n, a, b]) => <img key={n} className="still" data-a={a} data-b={b} src={`renders/${n}.webp`} alt="" loading={n === 'hero' ? 'eager' : 'lazy'} />)}</>
}

export function Journey() {
  const alt = useRef<HTMLSpanElement>(null)
  const lvl = useRef<HTMLSpanElement>(null)
  const ruler = useRef<HTMLOListElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const siteReady = useUI((u) => u.siteReady)
  const broken = useUI((u) => !!u.error)
  const flat = !hasWebGL || broken

  // instrumentos lidos do mesmo progresso que move a obra
  useEffect(() => {
    let last = ''
    const f = () => {
      const p = live.journey
      const es = local(p, 'estrutura'), fa = local(p, 'fachada')
      const b = (es < 1 ? es * 9 : lerp(9, 16, seg(fa, 0, 0.4)))
      const h = b < 1 ? b * 5 : b < 2 ? lerp(5, 10, b - 1) : Math.min(58.3, 10 + (b - 2) * 3.7)
      const n = clamp(Math.floor(b - 2), 0, 13)
      const cur = STAGES.findIndex((s) => p < range(s.ch)[1])
      const ac = local(p, 'acabamento'), it = local(p, 'interior')
      const done = [seg(ac, 0.08, 0.26), seg(ac, 0.14, 0.46), seg(ac, 0.26, 0.6), seg(ac, 0.5, 0.86), seg(ac, 0.64, 0.8), seg(it, 0, 0.75)]
      const k = `${h.toFixed(1)}|${n}|${cur}|${done.map((d) => Math.round(d * 50)).join()}`
      if (k === last) return
      last = k
      if (alt.current) alt.current.textContent = h.toFixed(1).replace('.', ',')
      if (lvl.current) lvl.current.textContent = String(n).padStart(2, '0')
      ruler.current?.childNodes.forEach((c, i) => (c as HTMLElement).classList.toggle('on', i === cur || (cur < 0 && i === 5)))
      list.current?.childNodes.forEach((c, i) => (c as HTMLElement).style.setProperty('--d', String(done[i])))
    }
    gsap.ticker.add(f)
    return () => gsap.ticker.remove(f)
  }, [])

  return (
    <Pinned
      id="inicio" k="journey" length={TOTAL} label="Prólogo e construção da torre" className={flat ? 'journey flat' : 'journey'}
      bg={flat ? <Stills /> : null}
      timeline={(tl, q, root) => {
        const A = (c: Parameters<typeof at>[0], t: number) => at(c, t)
        // hero sai
        tl.fromTo(q('.hero-copy'), { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -60, duration: A('hero', 0.8) - A('hero', 0.15) }, A('hero', 0.15))
        // estrada: de perfil, a faixa escura é o palco do texto; de cima, o texto ocupa as margens
        const track = q('.band-track')[0] as HTMLElement
        tl.fromTo(q('.band'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.004 }, A('manifest', 0.28))
        tl.fromTo(track, { x: () => root.offsetWidth }, { x: () => -(track.scrollWidth - root.offsetWidth * 0.5), duration: A('manifest', 0.7) - A('manifest', 0.28) }, A('manifest', 0.28))
        tl.fromTo(q('.band [pathLength]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.012, stagger: 0.0006 }, A('manifest', 0.32))
        tl.to(q('.band'), { autoAlpha: 0, duration: 0.008 }, A('manifest', 0.665))
        show(tl, q('.way-h'), A('manifest', 0.83), A('gate', 0.12))
        show(tl, q('.way-p'), A('manifest', 0.86), A('gate', 0.1))
        ;(q('.way-l li') as HTMLElement[]).forEach((n, i) => show(tl, n, A('manifest', 0.865 + i * 0.03), A('gate', 0.08 + i * 0.015)))
        // etapas
        STAGES.forEach((s, i) => show(tl, q(`[data-stage="${i}"]`), A(s.ch, i ? 0.06 : 0.3), A(s.ch, 0.97)))
        tl.fromTo(q('.meter'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, A('estrutura', 0.02)).to(q('.meter'), { autoAlpha: 0, duration: 0.01 }, A('entrega', 0.96))
        tl.fromTo(q('.ruler'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, A('terreno', 0.3)).to(q('.ruler'), { autoAlpha: 0, duration: 0.01 }, A('aproximacao', 0.1))
        // travessia e interior
        show(tl, q('.cross'), A('aproximacao', 0.12), A('aproximacao', 0.6))
        show(tl, q('.fit'), A('obra', 0.1), null)
        tl.to(q('.fit-a'), { autoAlpha: 0, duration: 0.008 }, A('interior', 0.4)).fromTo(q('.fit-b'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.008 }, A('interior', 0.45))
        if (flat) (q('.still') as HTMLElement[]).forEach((n, i) => {
          const a = Number(n.dataset.a), b = Number(n.dataset.b)
          if (i) tl.fromTo(n, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.008 }, a)
          tl.fromTo(n, { scale: 1.02 }, { scale: 1.1, duration: Math.min(1, b) - a }, a)
        })
      }}
    >
      <div className="hero-copy">
        <h1>Construindo o que move o futuro.</h1>
        <div className="hero-side">
          <p>Engenharia, tecnologia e precisão transformando projetos em estruturas extraordinárias.</p>
          <span className="cue" aria-hidden="true"><i />Role para construir</span>
        </div>
      </div>

      <div className="band">
        <div className="band-track">
          <div className="band-a"><Logo /><p>Projetamos, içamos e montamos as estruturas que <em>sustentam cidades</em>.</p></div>
          <div className="band-b"><BeamSection /><p><b>Perfil I laminado</b>A peça mais simples da obra carrega todas as outras. É por ela que a gente começa.</p></div>
          <p className="band-c" aria-hidden="true"><span>Estruturas metálicas</span><i>×</i><span className="ol">Concreto</span><i>×</i><span>Infraestrutura</span></p>
        </div>
      </div>

      <div className="way">
        <h2 className="way-h">Da fábrica ao canteiro, sem desvio.</h2>
        <p className="way-p">{siteReady || flat ? 'O portão do canteiro está logo à frente.' : 'Preparando o canteiro logo à frente.'}</p>
        <ul className="way-l">
          <li><b>Carga certa</b>Cada peça sai com o lugar dela já definido no projeto.</li>
          <li><b>Rota estudada</b>Altura, peso e raio de giro conferidos antes da partida.</li>
          <li><b>Chegada no tempo</b>O guindaste só sobe quando a carga está no pátio.</li>
        </ul>
      </div>

      <div className="stages">
        {STAGES.map((s, i) => (
          <div key={s.ch} data-stage={i} className="stage-copy">
            <p className="stage-n"><span>Etapa</span> {i + 1}<small>/6</small></p>
            <h2>{s.t}</h2>
            <p>{s.d}</p>
          </div>
        ))}
      </div>
      <div className="meter">
        <p><span ref={alt}>0,0</span><small>m</small></p>
        <p className="meter-l">Pavimento-tipo <b ref={lvl}>00</b> de 13</p>
      </div>
      <ol className="ruler" ref={ruler} aria-label="Etapas da construção">
        {STAGES.map((s) => { const [a, b] = range(s.ch); return <li key={s.ch}><button type="button" onClick={() => goTo('inicio', lerp(a, b, 0.6))}>{s.t}</button></li> })}
      </ol>

      <p className="cross">A fachada está pronta.<br />A obra continua por dentro.</p>
      <div className="fit">
        <div className="fit-t"><h2 className="fit-a">Do concreto à entrega.</h2><h2 className="fit-b">Pronto para uso.</h2></div>
        <ul ref={list}>{FINISH.map((f) => <li key={f}>{f}</li>)}</ul>
      </div>
    </Pinned>
  )
}
