import * as THREE from 'three'
import { BuildSet, boxGeo, cylGeo, instances, mat4, merged, type Piece } from './kit'
import { mats } from '../materials'
import { slabY, T } from './tower'
import { clamp } from '../../lib/math'

const CX = [-17.78, -11.85, -5.93, 0, 5.93, 11.85, 17.78]
const CZ = [-8.15, 0, 8.15]
const EDGE = 19.8

/** Estrutura de concreto dentro da volumetria do Office Tower: fundação → pilares → vigas → lajes, nível a nível. */
export class Structure {
  group = new THREE.Group()
  private found: BuildSet
  private lean: BuildSet
  private conc: BuildSet
  private slabs: BuildSet
  private ply: BuildSet
  private rebarMesh: THREE.Mesh
  private starters: THREE.InstancedMesh
  private rails: THREE.Group
  private props: THREE.InstancedMesh
  private crown = new THREE.Group()
  /** instante de conclusão de cada laje, em progresso de estrutura */
  readonly done: number[] = []

  constructor() {
    const f: Piece[] = []
    const l: Piece[] = []
    const c: Piece[] = []
    const s: Piece[] = []
    const pl: Piece[] = []
    // ---- fundação (0–1) ----
    l.push({ x: 0, y: 0.03, z: 0, w: 48, h: 0.06, d: 26, t0: 0, t1: 0.2, grow: 'x' })
    for (let i = 0; i < 4; i++) f.push({ x: -17.25 + i * 11.5, y: 0.45, z: 0, w: 11.5, h: 0.78, d: 23.8, t0: 0.42 + i * 0.1, t1: 0.56 + i * 0.1, grow: 'x' })
    for (const x of [...CX, -21.9, 21.9]) for (const z of [...CZ, -10.9, 10.9]) f.push({ x, y: 1.35, z, w: 0.62, h: 1.1, d: 0.62, t0: 0.84, t1: 1, grow: 'y' })

    // ---- embasamento e torre (0–1) ----
    const N = T.levels + 3
    const dt = 1 / N
    let L = 0
    const level = (y0: number, y1: number, hx: number, hz: number, col: [number, number][], core: boolean) => {
      const a = L * dt
      const b = (L + 1) * dt
      const top = y1 - 0.3
      for (const [x, z] of col) c.push({ x, y: (y0 + top) / 2, z, w: 0.56, h: top - y0, d: 0.56, t0: a + dt * 0.02, t1: a + dt * 0.5, grow: 'y' })
      if (core) {
        const h = top - y0
        for (const [x, z, w, d] of [[-6, -3.1, 0.3, 4.6], [6, -3.1, 0.3, 4.6], [0, -5.3, 12, 0.3], [-3.6, -0.9, 4.8, 0.3], [3.6, -0.9, 4.8, 0.3], [0, -3.1, 0.25, 4.2]]) c.push({ x, y: y0 + h / 2, z, w, h, d, t0: a, t1: a + dt * 0.55, grow: 'y' })
      }
      for (const z of [...CZ]) c.push({ x: 0, y: y1 - 0.5, z, w: hx * 2 - 0.4, h: 0.5, d: 0.34, t0: a + dt * 0.45, t1: a + dt * 0.75, grow: 'x' })
      for (const x of CX) c.push({ x, y: y1 - 0.48, z: 0, w: 0.32, h: 0.46, d: hz * 2 - 0.4, t0: a + dt * 0.5, t1: a + dt * 0.8, grow: 'z' })
      s.push({ x: 0, y: y1 - 0.15, z: 0, w: hx * 2, h: 0.3, d: hz * 2, t0: a + dt * 0.62, t1: b, grow: 'x' })
      this.done.push(b)
      L++
    }
    const pod: [number, number][] = []
    for (const x of [...CX, -21.9, 21.9]) for (const z of [...CZ, -10.9, 10.9]) pod.push([x, z])
    const tw: [number, number][] = CX.flatMap((x) => CZ.map((z) => [x, z] as [number, number]))
    level(0.8, 5, 22.4, 11.3, pod, true)
    level(5, slabY(0), 22.4, 11.3, pod, true)
    for (let k = 1; k <= T.levels; k++) level(slabY(k - 1), k === T.levels ? T.roof : slabY(k), EDGE, 8.75, tw, true)

    this.lean = new BuildSet(l, mats.slab())
    this.found = new BuildSet(f, mats.concrete())
    this.conc = new BuildSet(c, mats.concrete())
    this.slabs = new BuildSet(s, mats.slab())
    for (let i = 0; i < 2; i++) pl.push({ x: 0, y: 0, z: 0, w: 0, h: 0, d: 0, t0: 2, t1: 3, grow: 'x' })
    this.ply = new BuildSet(pl, mats.ply())
    this.group.add(this.lean.mesh, this.found.mesh, this.conc.mesh, this.slabs.mesh, this.ply.mesh)

    // malha de aço da sapata corrida
    const bars: THREE.BufferGeometry[] = []
    for (let x = -22.8; x <= 22.8; x += 0.6) bars.push(boxGeo(0.045, 0.045, 23, x, 0.42, 0))
    for (let z = -11.4; z <= 11.4; z += 0.6) bars.push(boxGeo(45.8, 0.045, 0.045, 0, 0.47, z))
    this.rebarMesh = merged(bars, mats.rebar())
    this.group.add(this.rebarMesh)

    // esperas dos pilares no topo: acompanham o último nível concretado
    const bar = merged([[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2], [0, 0.2], [0, -0.2], [0.2, 0], [-0.2, 0]].map(([x, z]) => cylGeo(0.012, 1.4, x, 0.7, z, 6)).concat([0.25, 0.6, 0.95].flatMap((y) => [boxGeo(0.44, 0.012, 0.012, 0, y, 0.2), boxGeo(0.44, 0.012, 0.012, 0, y, -0.2), boxGeo(0.012, 0.012, 0.44, 0.2, y, 0), boxGeo(0.012, 0.012, 0.44, -0.2, y, 0)])), mats.rebar()).geometry
    this.starters = instances(bar, mats.rebar(), tw.map(([x, z]) => mat4(x, 0, z)))
    this.crown.add(this.starters)
    // guarda-corpo de proteção
    this.rails = new THREE.Group()
    const posts: THREE.Matrix4[] = []
    const hx = EDGE - 0.1, hz = 8.65
    for (let x = -hx; x <= hx + 0.01; x += (hx * 2) / 14) for (const z of [-hz, hz]) posts.push(mat4(x, 0.55, z))
    for (let z = -hz; z <= hz + 0.01; z += (hz * 2) / 6) for (const x of [-hx, hx]) posts.push(mat4(x, 0.55, z))
    this.rails.add(instances(new THREE.BoxGeometry(0.05, 1.1, 0.05), mats.orange(), posts))
    this.rails.add(merged([0.55, 1.08].flatMap((y) => [boxGeo(hx * 2, 0.04, 0.03, 0, y, hz), boxGeo(hx * 2, 0.04, 0.03, 0, y, -hz), boxGeo(0.03, 0.04, hz * 2, hx, y, 0), boxGeo(0.03, 0.04, hz * 2, -hx, y, 0)]).concat([boxGeo(hx * 2, 0.16, 0.025, 0, 0.09, hz), boxGeo(hx * 2, 0.16, 0.025, 0, 0.09, -hz)]), mats.orange()))
    this.crown.add(this.rails)
    const r2 = this.rails.clone()
    r2.position.y = -T.pitch
    this.crown.add(r2)
    // escoramento sob a laje mais nova
    const pr: THREE.Matrix4[] = []
    for (let x = -18.6; x <= 18.7; x += 2.05) for (const z of [-6.4, -2.4, 2.1, 4.2, 6.4]) if (!(Math.abs(x) < 6.4 && z < -0.5 && z > -5.6)) pr.push(mat4(x, -T.pitch / 2 - 0.1, z))
    this.props = instances(cylGeo(0.035, T.pitch - 0.32, 0, 0, 0, 6), mats.orangeDark(), pr)
    this.crown.add(this.props)
    this.group.add(this.crown)
  }

  /** f: progresso da fundação; p: progresso da estrutura (ambos 0–1). */
  update(f: number, p: number, closing: number) {
    this.lean.update(f)
    this.found.update(f)
    this.conc.update(p)
    this.slabs.update(p)
    this.rebarMesh.visible = f > 0.16 && p < 0.2
    this.rebarMesh.scale.x = clamp((f - 0.16) / 0.24, 0.001, 1)
    let top = -1
    for (let i = 0; i < this.done.length; i++) if (p >= this.done[i] - 0.004) top = i
    const twr = top - 1
    this.crown.visible = twr >= 0 && closing < 0.02
    if (twr >= 0) {
      this.crown.position.y = twr >= T.levels ? T.roof : slabY(twr)
      this.starters.visible = this.props.visible = twr < T.levels
      this.props.visible &&= twr > 0
      this.crown.children[2].visible = twr > 0
    }
  }
}
