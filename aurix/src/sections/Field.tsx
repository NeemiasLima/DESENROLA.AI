import { Pinned, show } from '../ui/Pinned'
import { MACHINES } from '../data/content'
import { Logo } from '../ui/Logo'
import { hasWebGL } from '../lib/quality'
import { useUI } from '../lib/store'

const useFlat = () => useUI((u) => !!u.error) || !hasWebGL

export function Crew() {
  const flat = useFlat()
  return (
    <Pinned id="equipe" k="crew" length={1.5} label="Pessoas e execução" className="crew" bg={flat && <img className="still on" src="renders/crew.webp" alt="" />}
      timeline={(tl, q) => {
        tl.fromTo(q('.crew h2 span'), { yPercent: 105 }, { yPercent: 0, duration: 0.16, stagger: 0.05, ease: 'power3.out' }, 0.04)
        tl.fromTo(q('.crew-p'), { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.12, ease: 'power2.out' }, 0.36)
      }}>
      <h2><b><span>Grandes estruturas</span></b><b><span>começam com</span></b><b><span>grandes equipes.</span></b></h2>
      <p className="crew-p">Planejamento, precisão e execução trabalham juntos para transformar projetos em estruturas que atravessam gerações.</p>
    </Pinned>
  )
}

export function Machines() {
  const flat = useFlat()
  const third = 1 / 3
  return (
    <Pinned id="equipamentos" k="machines" length={5.2} label="Equipamentos" className="machines"
      bg={<>
        <div className="m-bg m0"><div className="m-orange" /><p className="m-word" aria-hidden="true">HEAVY</p></div>
        <div className="m-bg m1"><div className="m-slab" /><p className="m-word" aria-hidden="true">FORÇA</p></div>
        <div className="m-bg m2"><div className="m-rule" /><p className="m-word" aria-hidden="true">ALCANCE</p></div>
        {flat && MACHINES.map((m, i) => <img key={m.id} className={`m-still s${i}`} src={`renders/${m.id}.webp`} alt="" />)}
      </>}
      timeline={(tl, q) => {
        // o laranja toma a tela e recolhe até virar faixa, no compasso da entrada da máquina
        tl.fromTo(q('.m-orange'), { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }, { clipPath: 'polygon(58% 0%, 78% 0%, 66% 100%, 46% 100%)', duration: 0.085, ease: 'power3.inOut' }, 0.04)
        tl.fromTo(q('.m0 .m-word'), { xPercent: 12 }, { xPercent: -14, duration: third }, 0)
        tl.fromTo(q('.m1'), { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.035, ease: 'power3.inOut' }, third - 0.03)
        tl.fromTo(q('.m-slab'), { scaleY: 0 }, { scaleY: 1, duration: 0.06, ease: 'power3.out' }, third + 0.02)
        tl.fromTo(q('.m1 .m-word'), { xPercent: 10 }, { xPercent: -12, duration: third }, third)
        tl.fromTo(q('.m2'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.035, ease: 'power3.inOut' }, 2 * third - 0.03)
        tl.fromTo(q('.m-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.2 }, 2 * third + 0.03)
        tl.fromTo(q('.m2 .m-word'), { xPercent: 8 }, { xPercent: -20, duration: third }, 2 * third)
        MACHINES.forEach((_, i) => { const a = i * third; show(tl, q(`.mc${i}`), a + (i ? 0.02 : 0.075), i < 2 ? a + third - 0.012 : null, 0.018); if (flat) { tl.fromTo(q(`.s${i}`), { autoAlpha: 0, xPercent: i % 2 ? 30 : -30 }, { autoAlpha: 1, xPercent: 0, duration: 0.05, ease: 'power2.out' }, a + 0.02); if (i < 2) tl.to(q(`.s${i}`), { autoAlpha: 0, duration: 0.01 }, a + third - 0.015) } })
      }}>
      {MACHINES.map((m, i) => (
        <div key={m.id} className={`mc mc${i}`}>
          <h2>{m.head.map((l) => <span key={l}>{l}</span>)}</h2>
          <div className="mc-foot">
            <h3>{m.name}</h3>
            <p>{m.note}</p>
            <dl>{m.dims.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <small>Medidas do modelo 3D exibido.</small>
          </div>
        </div>
      ))}
    </Pinned>
  )
}

export function Logistics() {
  const flat = useFlat()
  return (
    <Pinned id="logistica" k="logistics" length={3.6} label="Caminhões e logística" className="logistics"
      bg={<><div className="l-road" /><Logo className="l-mark" title="" />{flat && <img className="m-still on" src="renders/truck.webp" alt="" />}</>}
      timeline={(tl, q) => {
        show(tl, q('.l1'), 0.03, 0.3, 0.04)
        show(tl, q('.l2'), 0.33, 0.52, 0.03)
        show(tl, q('.l3'), 0.56, 0.72, 0.03)
        show(tl, q('.l4'), 0.8, null, 0.04)
        tl.fromTo(q('.l-mark'), { xPercent: 30 }, { xPercent: -40, duration: 1 }, 0)
        tl.fromTo(q('.l-road'), { '--x': '0px' }, { '--x': '-1400px', duration: 0.5, ease: 'power1.inOut' }, 0)
      }}>
      <h2 className="l1">Precisão em cada movimento.</h2>
      <div className="l2"><h3>Carreta porta-contêiner</h3><p>Cavalo mecânico de dois eixos e semirreboque de três. A estrutura viaja fechada no contêiner e só é aberta no canteiro.</p></div>
      <div className="l3"><h3>Cinco eixos, doze pneus</h3><p>Rodado duplo na tração, pneu largo simples no semirreboque. O peso se divide antes de tocar o asfalto.</p></div>
      <h2 className="l4">Eficiência em cada etapa.</h2>
    </Pinned>
  )
}
