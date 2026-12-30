import { useEffect, useRef } from 'react'
import { hoist, Lines, Pinned, wipe } from '../ui/Pinned'
import { BeamSection } from '../ui/drawings'
import { FINISH, STAGES } from '../data/content'
import { at, local, range, TOTAL } from '../data/journey'
import { gsap, goTo } from '../lib/scroll'
import { live, useUI } from '../lib/store'
import { clamp, lerp, seg } from '../lib/math'
import { hasWebGL } from '../lib/quality'

const STILL = [['hero', 0, at('manifest', 0.2)], ['manifest', at('manifest', 0.2), at('manifest', 0.76)], ['estrada', at('manifest', 0.76), at('gate', 0.9)], ['terreno', at('gate', 0.9), at('fundacao', 0.1)], ['fundacao', at('fundacao', 0.1), at('estrutura', 0.1)], ['estrutura', at('estrutura', 0.1), at('equipe', 0)], ['equipe', at('equipe', 0), at('fachada', 0.1)], ['fachada', at('fachada', 0.1), at('fachada', 0.9)], ['entrega', at('fachada', 0.9), at('aproximacao', 0.7)], ['obra', at('aproximacao', 0.7), at('acabamento', 0.25)], ['acabamento', at('acabamento', 0.25), at('acabamento', 0.8)], ['interior', at('acabamento', 0.8), 1.01]] as const

/** Alternativa composta com renders dos mesmos modelos, para quando não há WebGL. */
function Stills() {
  return <>{STILL.map(([n, a, b]) => <picture key={n}>{n === 'hero' && <source media="(max-aspect-ratio: 1/1)" srcSet="renders/hero-m.webp" />}<img className={n === 'hero' ? 'still on' : 'still'} data-a={a} data-b={b} src={`renders/${n}.webp`} alt="" loading={n === 'hero' ? 'eager' : 'lazy'} /></picture>)}</>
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
      const k = `${h.toFixed(1)}|${n}|${cur}|${Math.round(p * 600)}|${done.map((d) => Math.round(d * 50)).join()}`
      if (k === last) return
      last = k
      if (alt.current) alt.current.textContent = h.toFixed(1).replace('.', ',')
      if (lvl.current) lvl.current.textContent = String(n).padStart(2, '0')
      ruler.current?.childNodes.forEach((c, i) => { const [x, y] = range(STAGES[i].ch); (c as HTMLElement).classList.toggle('on', i === cur || (cur < 0 && i === 5)); (c as HTMLElement).style.setProperty('--d', String(seg(p, x, y))) })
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
        const L = (c: string) => q(`${c} .ln > span`) as HTMLElement[]
        // abertura: o texto sai linha a linha quando o contêiner entra
        tl.to(L('.hero h1'), { yPercent: -140, duration: A('hero', 0.5) - A('hero', 0.12), stagger: 0.002, ease: 'power2.in' }, A('hero', 0.12))
        tl.to(q('.hero-side'), { clipPath: 'inset(0% 0% 0% 100%)', duration: A('hero', 0.5) - A('hero', 0.12) }, A('hero', 0.12))
        // estrada: de perfil, a faixa escura é o palco do texto; de cima, o texto ocupa as margens
        const road = q('.band-track')[0] as HTMLElement
        tl.fromTo(q('.band'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.004 }, A('manifest', 0.28))
        tl.fromTo(road, { x: () => root.offsetWidth }, { x: () => -(road.scrollWidth - root.offsetWidth * 0.5), duration: A('manifest', 0.7) - A('manifest', 0.28) }, A('manifest', 0.28))
        tl.fromTo(q('.band [pathLength]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.012, stagger: 0.0006 }, A('manifest', 0.32))
        tl.to(q('.band'), { autoAlpha: 0, duration: 0.008 }, A('manifest', 0.665))
        hoist(tl, L('.way-h'), A('manifest', 0.83), A('gate', 0.12), 0.014)
        ;(q('.way-l li') as HTMLElement[]).forEach((n, i) => wipe(tl, n, A('manifest', 0.865 + i * 0.03), A('gate', 0.08 + i * 0.015), 0.012))
        // faixa de legenda da prancha: sobe com o canteiro, recolhe na travessia e volta no interior
        tl.fromTo(q('.sheet'), { yPercent: 101 }, { yPercent: 0, duration: 0.012, ease: 'power3.out' }, A('terreno', 0.3))
        STAGES.forEach((s, i) => { hoist(tl, L(`[data-stage="${i}"]`), A(s.ch, i ? 0.05 : 0.36), A(s.ch, i === 5 ? 0.98 : 1), 0.009); wipe(tl, q(`[data-stage="${i}"] p`), A(s.ch, i ? 0.08 : 0.4), A(s.ch, i === 5 ? 0.98 : 1), 0.01) })
        wipe(tl, q('.meter'), A('estrutura', 0.02), A('entrega', 0.96), 0.01)
        tl.to(q('.sheet'), { yPercent: 101, duration: 0.012, ease: 'power2.in' }, A('aproximacao', 0.02))
        hoist(tl, L('.cross'), A('aproximacao', 0.14), A('aproximacao', 0.6), 0.013)
        tl.set(q('.ruler'), { display: 'none' }, A('aproximacao', 0.8)).set(q('.finish'), { display: 'grid' }, A('aproximacao', 0.8))
        tl.to(q('.sheet'), { yPercent: 0, duration: 0.012, ease: 'power3.out' }, A('obra', 0.08))
        hoist(tl, L('.fit-a'), A('obra', 0.14), A('interior', 0.42), 0.01)
        wipe(tl, q('.fit-a p'), A('obra', 0.2), A('interior', 0.42), 0.01)
        hoist(tl, L('.fit-b'), A('interior', 0.45), null, 0.01)
        wipe(tl, q('.fit-b p'), A('interior', 0.5), null, 0.01)
        if (flat) (q('.still') as HTMLElement[]).forEach((n, i) => {
          const a = Number(n.dataset.a), b = Number(n.dataset.b)
          if (i) tl.fromTo(n, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.008 }, a)
          tl.fromTo(n, { scale: 1.02 }, { scale: 1.1, duration: Math.min(1, b) - a }, a)
        })
      }}
    >
      <div className="hero hero-copy">
        <h1 className="plate"><Lines of={['Construindo o que', 'move o futuro.']} /></h1>
        <div className="hero-side">
          <p>Engenharia e construção de galpões, edifícios e obras de infraestrutura.</p>
          <span className="cue" aria-hidden="true">Role para construir</span>
        </div>
      </div>

      <div className="band">
        <div className="band-track">
          <p className="band-a plate">Projetamos, içamos<br />e montamos o que<br />sustenta cidades.</p>
          <div className="band-b"><BeamSection /><p><b>Perfil I laminado</b>A peça mais simples da obra carrega todas as outras. É por ela que a gente começa.</p></div>
          <dl className="band-c">
            <div><dd>12,19 m</dd><dt>Comprimento do contêiner em viagem</dt></div>
            <div><dd>2,90 m</dd><dt>Altura da carga, sem contar a carreta</dt></div>
            <div><dd>5 eixos</dd><dt>Dividem o peso até o canteiro</dt></div>
          </dl>
        </div>
      </div>

      <div className="way">
        <h2 className="way-h plate"><Lines of={['Da fábrica', 'ao canteiro,', 'sem desvio.']} /></h2>
        <ul className="way-l">
          <li><b>Carga certa</b>Cada peça sai com o lugar dela já definido no projeto.</li>
          <li><b>Rota estudada</b>Altura, peso e raio de giro conferidos antes da partida.</li>
          <li><b>{siteReady || flat ? 'Portão à frente' : 'Preparando o canteiro'}</b>O guindaste só sobe quando a carga está no pátio.</li>
        </ul>
      </div>

      <p className="cross plate"><Lines of={['A fachada está pronta.', 'A obra continua por dentro.']} /></p>

      <div className="sheet">
        <ol className="ruler" ref={ruler} aria-label="Etapas da construção">
          {STAGES.map((s) => { const [a, b] = range(s.ch); return <li key={s.ch}><button type="button" onClick={() => goTo('inicio', lerp(a, b, 0.6))}>{s.t}</button></li> })}
        </ol>
        <ul className="ruler finish" ref={list}>{FINISH.map((f) => <li key={f}><span>{f}</span></li>)}</ul>
        <div className="sheet-in">
          <div className="sheet-t">
            {STAGES.map((s, i) => (
              <div key={s.ch} data-stage={i}><h2 className="plate"><Lines of={[s.t]} /></h2><p>{s.d}</p></div>
            ))}
            <div className="fit-a"><h2 className="plate"><Lines of={['Do bruto ao acabado']} /></h2><p>O mesmo ambiente, sem corte: do bloco aparente ao mobiliário no lugar.</p></div>
            <div className="fit-b"><h2 className="plate"><Lines of={['Pronto para uso']} /></h2><p>Seis frentes de acabamento concluídas na ordem em que acontecem na obra.</p></div>
          </div>
          <p className="meter"><i>Altura</i><b><span ref={alt}>0,0</span> m</b><span>Pavimento-tipo <span ref={lvl}>00</span> de 13</span></p>
        </div>
      </div>
    </Pinned>
  )
}
