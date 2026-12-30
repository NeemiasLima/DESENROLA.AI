import { hoist, Lines, Pinned, wipe } from '../ui/Pinned'
import { MACHINES } from '../data/content'
import { hasWebGL } from '../lib/quality'
import { useUI } from '../lib/store'

const useFlat = () => useUI((u) => !!u.error) || !hasWebGL

export function Crew() {
  const flat = useFlat()
  return (
    <Pinned id="equipe" k="crew" length={1.5} label="Pessoas e execução" className="crew" bg={flat && <img className="still on" src="renders/crew.webp" alt="" />}
      timeline={(tl, q) => {
        hoist(tl, q('.crew .ln > span'), 0.02, null, 0.14)
        wipe(tl, q('.crew-p'), 0.34, null, 0.12)
      }}>
      <h2 className="plate"><Lines of={['Grandes', 'estruturas', 'começam com', 'grandes equipes.']} /></h2>
      <p className="crew-p">Mestre, engenheira, operadores e montadores dividem a mesma laje e o mesmo cronograma.</p>
    </Pinned>
  )
}

export function Machines() {
  const flat = useFlat()
  const third = 1 / 3
  return (
    <Pinned id="equipamentos" k="machines" length={5.2} label="Equipamentos" className="machines"
      bg={<>
        <div className="m-bg m0"><div className="m-orange" /></div>
        <div className="m-bg m1" />
        <div className="m-bg m2" />
        {flat && MACHINES.map((m, i) => <img key={m.id} className={`m-still s${i}`} src={`renders/${m.id}.webp`} alt="" />)}
      </>}
      timeline={(tl, q) => {
        // o laranja toma a tela e recolhe numa aresta, no compasso da entrada da máquina
        tl.fromTo(q('.m-orange'), { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }, { clipPath: 'polygon(122% 0%, 122% 0%, 100% 100%, 100% 100%)', duration: 0.085, ease: 'power3.inOut' }, 0.04)
        tl.fromTo(q('.m1'), { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.035, ease: 'power3.inOut' }, third - 0.03)
        tl.fromTo(q('.m2'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.035, ease: 'power3.inOut' }, 2 * third - 0.03)
        MACHINES.forEach((_, i) => {
          const a = i * third, end = i < 2 ? a + third - 0.012 : null
          hoist(tl, q(`.mc${i} .ln > span`), a + (i ? 0.025 : 0.085), end, 0.03)
          wipe(tl, q(`.mc${i} .mc-foot`), a + (i ? 0.05 : 0.11), end, 0.035)
          if (flat) { tl.fromTo(q(`.s${i}`), { autoAlpha: 0, xPercent: i % 2 ? 30 : -30 }, { autoAlpha: 1, xPercent: 0, duration: 0.05, ease: 'power2.out' }, a + 0.02); if (i < 2) tl.to(q(`.s${i}`), { autoAlpha: 0, duration: 0.01 }, a + third - 0.015) }
        })
      }}>
      {MACHINES.map((m, i) => (
        <div key={m.id} className={`mc mc${i}`}>
          <h2 className="plate"><Lines of={m.head} /></h2>
          <div className="mc-foot">
            <div><h3>{m.name}</h3><p>{m.note}</p></div>
            <dl>{m.dims.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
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
      bg={flat && <img className="m-still on" src="renders/truck.webp" alt="" />}
      timeline={(tl, q) => {
        hoist(tl, q('.l1 .ln > span'), 0.03, 0.27, 0.05)
        wipe(tl, q('.l2'), 0.33, 0.51, 0.04)
        wipe(tl, q('.l3'), 0.57, 0.71, 0.04)
        hoist(tl, q('.l4 .ln > span'), 0.82, null, 0.06)
      }}>
      <h2 className="l1 plate"><Lines of={['A carga chega', 'na hora do', 'guindaste.']} /></h2>
      <div className="l2"><h3>Carreta porta-contêiner</h3><p>Cavalo mecânico de dois eixos e semirreboque de três. A estrutura viaja fechada e só é aberta no canteiro.</p></div>
      <div className="l3"><h3>Cinco eixos, doze pneus</h3><p>Rodado duplo na tração, pneu largo simples no semirreboque. O peso se divide antes de tocar o asfalto.</p></div>
      <h2 className="l4 plate"><Lines of={['Da fábrica', 'ao eixo', 'do pilar.']} /></h2>
    </Pinned>
  )
}
