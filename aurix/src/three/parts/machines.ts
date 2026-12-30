import * as THREE from 'three'
import { model } from '../assets'
import { livery } from '../materials'
import { logoPlane } from './kit'
import { clamp } from '../../lib/math'

const wa = new THREE.Vector3()
const wb = new THREE.Vector3()
const q = new THREE.Quaternion()
const pq = new THREE.Quaternion()

/** Cilindro hidráulico: camisa e haste continuam alinhadas entre os pinos quando a máquina se move. */
class Ram {
  private rb: THREE.Quaternion
  private rr: THREE.Quaternion
  private db: THREE.Vector3
  private dr: THREE.Vector3
  constructor(private barrel: THREE.Object3D, private rod: THREE.Object3D) {
    this.rb = barrel.quaternion.clone()
    this.rr = rod.quaternion.clone()
    this.db = this.dir(barrel, rod)
    this.dr = this.dir(rod, barrel)
  }
  /** direção até o outro pino no espaço do pai */
  private dir(a: THREE.Object3D, b: THREE.Object3D) {
    a.getWorldPosition(wa); b.getWorldPosition(wb)
    const d = wb.clone().sub(wa).normalize()
    a.parent!.getWorldQuaternion(pq)
    return d.applyQuaternion(pq.invert())
  }
  solve() {
    this.barrel.quaternion.copy(q.setFromUnitVectors(this.db, this.dir(this.barrel, this.rod))).multiply(this.rb)
    this.rod.quaternion.copy(q.setFromUnitVectors(this.dr, this.dir(this.rod, this.barrel))).multiply(this.rr)
  }
}

abstract class Machine {
  root: THREE.Object3D
  protected rams: Ram[] = []
  constructor(path: string) {
    this.root = model(path).clone(true)
    this.root.updateMatrixWorld(true)
  }
  protected n(name: string) { return this.root.getObjectByName(name)! }
  protected ram(b: string, r: string) { this.rams.push(new Ram(this.n(b), this.n(r))) }
  protected solve() { this.root.updateMatrixWorld(true); for (const r of this.rams) r.solve() }
  protected brand(parent: THREE.Object3D, w: number, x: number, y: number, z: number, side: 1 | -1, fg = '#f5f5f2', ac = '#101214', sub = false) {
    const p = logoPlane(w, fg, ac, sub)
    p.position.set(x, y, z)
    p.rotation.y = (side * Math.PI) / 2
    parent.add(p)
    return p
  }
}

export class Excavator extends Machine {
  constructor(paint: THREE.ColorRepresentation = 0xf54d02) {
    super('machinery/excavator.glb')
    livery(this.root, paint, { rough: 0.8 })
    this.ram('boom_ram_L_barrel', 'boom_ram_L_rod'); this.ram('boom_ram_R_barrel', 'boom_ram_R_rod')
    this.ram('stick_ram_barrel', 'stick_ram_rod'); this.ram('bucket_ram_barrel', 'bucket_ram_rod')
    this.brand(this.n('upper_body'), 1.45, 1.63, 1.28, -1.35, 1)
    this.brand(this.n('upper_body'), 1.45, -1.64, 1.28, -1.35, -1)
  }
  /** ângulos relativos à pose original, em rad: positivo abaixa/recolhe */
  pose(swing: number, boom: number, stick: number, bucket: number) {
    this.n('upper_body').rotation.y = swing
    this.n('boom').rotation.x = clamp(boom, -0.35, 0.32)
    this.n('stick').rotation.x = clamp(stick, -0.75, 0.45)
    this.n('bucket').rotation.x = clamp(bucket, -0.7, 0.9)
    this.solve()
  }
}

export class Loader extends Machine {
  constructor(paint: THREE.ColorRepresentation = 0xf54d02) {
    super('machinery/wheel-loader.glb')
    livery(this.root, paint, { rough: 0.8, tint: { bucket: 0x25282b } })
    this.ram('lift_ram_L_barrel', 'lift_ram_L_rod'); this.ram('lift_ram_R_barrel', 'lift_ram_R_rod'); this.ram('tilt_ram_barrel', 'tilt_ram_rod')
    this.brand(this.root, 1.15, 0.89, 2.02, -2.55, 1)
    this.brand(this.root, 1.15, -0.89, 2.02, -2.55, -1)
  }
  /** lift 0–1 sobe os braços; tilt em rad mantém ou despeja a caçamba */
  pose(lift: number, tilt: number, roll: number, steer = 0) {
    const a = clamp(lift) * 1.18
    this.n('lift_arms').rotation.x = -a
    this.n('bucket').rotation.x = a * 0.82 + tilt
    this.n('bellcrank').rotation.x = -tilt * 0.5 + a * 0.18
    this.n('front_frame').rotation.y = steer
    for (const w of ['FL', 'FR', 'RL', 'RR']) this.n('wheel_' + w).rotation.x = roll / 0.855
    this.solve()
  }
}

export class Truck extends Machine {
  constructor(bed: THREE.ColorRepresentation = 0x1d2023, cab: THREE.ColorRepresentation = 0xf54d02) {
    super('vehicles/dump-truck.glb')
    livery(this.root, bed, { tint: { front_frame: cab }, rough: 0.8 })
    for (const s of ['L', 'R']) { this.ram(`hoist_ram_${s}_barrel`, `hoist_ram_${s}_rod`); this.ram(`steer_ram_${s}_barrel`, `steer_ram_${s}_rod`) }
    this.brand(this.n('bed'), 3.7, 1.6, 0.88, 2.55, 1, '#f5f5f2', '#ff5a1f', true)
    this.brand(this.n('bed'), 3.7, -1.6, 0.88, 2.55, -1, '#f5f5f2', '#ff5a1f', true)
  }
  /** bed 0–1 bascula a caçamba (até 62°) */
  pose(bed: number, roll: number, steer = 0) {
    this.n('bed').rotation.x = -clamp(bed) * 1.08
    this.n('front_frame').rotation.y = steer
    for (const w of ['FL', 'FR', 'ML', 'MR', 'RL', 'RR']) this.n('wheel_' + w).rotation.x = roll / 0.83
    this.solve()
  }
}

export class Crane extends Machine {
  head = new THREE.Group()
  private mast2: THREE.Object3D
  private restDrop = 16.2
  constructor(paint: THREE.ColorRepresentation = 0xf54d02) {
    super('machinery/tower-crane.glb')
    livery(this.root, paint, { all: true, rough: 0.55 })
    const g = this.n('slewing').parent!
    this.head.add(this.n('slewing'), this.n('trolley'))
    g.add(this.head)
    // telescopagem: segundo trecho de mastro, cortado na emenda
    this.mast2 = this.n('body').clone(true)
    this.mast2.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const src = m.material as THREE.Material
      const c = src.clone()
      c.onBeforeCompile = src.onBeforeCompile
      c.customProgramCacheKey = src.customProgramCacheKey
      c.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -39)]
      c.clipShadows = true
      m.material = c
    })
    g.add(this.mast2)
  }
  /** climb: metros acima da altura original · slew rad · reach m · hook: cota do gancho */
  pose(climb: number, slew: number, reach: number, hook: number) {
    this.head.position.y = climb
    this.head.rotation.y = slew
    this.mast2.position.y = (this.mast2.userData.y ??= this.mast2.position.y) + climb
    this.mast2.visible = climb > 1
    const t = this.n('trolley')
    t.position.z = clamp(reach, 5, 48)
    const need = Math.max(2, 40.2 + climb - 0.7 - hook)
    this.n('hook_block').position.y = -(need + 0.7)
    this.n('hoist_cable').scale.y = need / (this.restDrop - 0.7)
  }
  hookPoint(out: THREE.Vector3) { this.root.updateMatrixWorld(true); return this.n('hook_block').getWorldPosition(out).add(wa.set(0, -1.5, 0)) }
}
