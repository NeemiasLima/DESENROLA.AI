import { useEffect, useRef } from 'react'
import { hoist, Lines, Pinned, wipe } from '../ui/Pinned'
import { BeamSection, FloorPlan, TowerElevation } from '../ui/drawings'
import { live, useUI, views } from '../lib/store'
import { clamp, seg } from '../lib/math'
import { hasWebGL } from '../lib/quality'

export function Engineering() {
  const raft = useRef<HTMLDivElement>(null)
  const node = useRef<HTMLDivElement>(null)
  const flat = useUI((u) => !!u.error) || !hasWebGL
  useEffect(() => {
    views.set('raft', { id: 'raft', el: raft.current!, key: 'node', p: () => clamp(seg(live.node, 0.2, 0.6) * 0.499, 0, 0.499) })
    views.set('joint', { id: 'joint', el: node.current!, key: 'node', p: () => 0.5 + seg(live.node, 0.62, 0.97) * 0.5 })
    return () => { views.delete('raft'); views.delete('joint') }
  }, [])
  return (
    <Pinned id="engenharia" k="node" length={4.4} label="Estruturas e engenharia" className="eng" view={false}
      bg={
        <div className="eng-track">
          <div className="eng-p eng-1">
            <div><h2 className="plate"><Lines of={['Antes do', 'concreto,', 'o cálculo.']} /></h2><p>Cada pilar existe primeiro como número. O desenho abre a obra; a obra confirma o desenho.</p></div>
            <TowerElevation />
            <FloorPlan />
          </div>
          <div className="eng-p eng-2">
            <h3 className="plate">Concreto</h3>
            <div className="eng-view" ref={raft}>{flat && <img src="renders/raft.webp" alt="" />}</div>
            <div className="eng-note"><p>Radier com vigas de borda e engrossamentos sob os pilares. Retire o concreto e aparece quem trabalha de verdade: a malha de aço.</p><ul><li>Malha superior e inferior</li><li>Vigas de borda</li><li>Seis arranques de pilar</li></ul></div>
          </div>
          <div className="eng-p eng-3">
            <h3 className="plate">Aço</h3>
            <div className="eng-view" ref={node}>{flat && <img src="renders/joint.webp" alt="" />}</div>
            <div className="eng-note"><p>Chapa de topo, enrijecedores, parafusos. A ligação entre viga e pilar se fecha peça por peça, na ordem de montagem.</p><BeamSection /></div>
          </div>
        </div>
      }
      timeline={(tl, q, root) => {
        const tr = q('.eng-track')[0] as HTMLElement
        hoist(tl, q('.eng-1 .ln > span'), 0.01, null, 0.05)
        const dist = () => -(tr.scrollWidth - root.offsetWidth)
        tl.fromTo(q('.eng-1 [pathLength]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.12, stagger: 0.0011 }, 0)
        tl.fromTo(q('.eng-1 .col, .eng-1 .bub, .eng-1 text'), { opacity: 0 }, { opacity: 1, duration: 0.03, stagger: 0.001 }, 0.12)
        tl.to(tr, { x: () => dist() * 0.5, duration: 0.24, ease: 'power1.inOut' }, 0.14)
        tl.to(tr, { x: dist, duration: 0.24, ease: 'power1.inOut' }, 0.55)
        tl.fromTo(q('.eng-3 [pathLength]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.14, stagger: 0.004 }, 0.64)
        wipe(tl, q('.eng-2 .eng-note'), 0.32, null, 0.05)
        wipe(tl, q('.eng-3 .eng-note'), 0.72, null, 0.05)
      }}
    />
  )
}
