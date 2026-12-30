import * as THREE from 'three'
import { mats } from '../materials'
import { texture } from '../assets'
import { box, boxGeo, cylGeo, instances, logoPlane, mat4, merged } from './kit'
import * as F from './furniture'
import { ROOM, T } from './tower'
import { Worker } from '../workers'
import { clamp, lerp, outCubic, pulse, rng, seg, smooth, sseg } from '../../lib/math'

const { x0, x1, y: Y, z1: ZW } = ROOM
const LEN = x1 - x0
const RAW = 3.38 // pé-direito bruto
const FIN = 2.8 // pé-direito acabado
const DOORS: [number, number][] = [[-5.4, -4.35], [3.1, 4.15]]

/** Pavimento real construído atrás da fachada, nas medidas exatas do vão recortado no Office Tower. */
export class Interior {
  group = new THREE.Group()
  lights: THREE.PointLight[] = []
  private uPaint = { value: 0 }
  private planks: THREE.InstancedMesh
  private pl: { x: number; z: number; t: number }[] = []
  private tiles: THREE.InstancedMesh
  private tl: { x: number; z: number; t: number }[] = []
  private strips: THREE.Mesh[] = []
  private stripMat: THREE.MeshStandardMaterial
  private rawGear: { o: THREE.Object3D; out: number; from?: number }[] = []
  private furn: { o: THREE.Object3D; t: number; y: number }[] = []
  private services = new THREE.Group()
  private studs: THREE.Object3D
  private endBoards: THREE.Mesh[] = []
  private slats: THREE.InstancedMesh
  private slatN = 0
  private sign: THREE.Mesh
  private clads: THREE.Mesh[] = []
  private base: THREE.Mesh
  private doors: THREE.Object3D
  private leaves: THREE.Object3D[] = []
  private ao: THREE.MeshBasicMaterial
  private crew: Record<string, Worker> = {}
  private m = new THREE.Matrix4()
  private lastA = -1

  constructor() {
    const g = this.group
    const cx = (x0 + x1) / 2
    const add = (...o: THREE.Object3D[]) => { g.add(...o); return o[0] }

    // ---- casca bruta ----
    add(box(LEN, 0.05, 9, mats.slab(), cx, Y - 0.02, 4.5))
    const ceil = box(LEN, 0.1, 9, mats.concrete(), cx, Y + RAW + 0.05, 4.5)
    add(ceil)
    const beams = [boxGeo(LEN, 0.5, 0.3, cx, Y + RAW - 0.2, 8.72)]
    for (const x of [-5.93, 0, 5.93, 11.85]) beams.push(boxGeo(0.32, 0.4, 9, x, Y + RAW - 0.2, 4.5))
    add(merged(beams, mats.concrete()))
    for (const x of [-5.93, 0, 5.93, 11.85]) {
      add(box(0.46, RAW, 0.46, mats.concrete(), x, Y + RAW / 2, 8.35))
      const c = box(0.54, FIN, 0.54, new THREE.MeshStandardMaterial({ color: 0xe9e8e4, roughness: 0.8 }), x, Y + FIN / 2, 8.35)
      this.clads.push(c); add(c)
    }

    // ---- parede do fundo: drywall com juntas → massa → pintura (shader com frente irregular) ----
    const sh = new THREE.Shape([[x0, 0], [x1, 0], [x1, RAW], [x0, RAW]].map(([a, b]) => new THREE.Vector2(a, b)))
    for (const [a, b] of DOORS) sh.holes.push(new THREE.Path([[a, 0], [b, 0], [b, 2.25], [a, 2.25]].map(([p, q]) => new THREE.Vector2(p, q))))
    const wallMat = this.drywall()
    const back = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.13, bevelEnabled: false }), wallMat)
    back.position.set(0, Y, -0.13)
    back.receiveShadow = back.castShadow = true
    add(back)
    const near = new THREE.Mesh(new THREE.BoxGeometry(0.12, RAW, 9), wallMat)
    near.position.set(x0 - 0.06, Y + RAW / 2, 4.5)
    near.receiveShadow = true
    add(near)
    // corredor escuro atrás das portas
    add(merged([boxGeo(LEN, RAW, 0.1, cx, Y + RAW / 2, -1.9), boxGeo(LEN, 0.05, 1.8, cx, Y, -1)], mats.concreteDark()))
    this.doors = merged(DOORS.flatMap(([a, b]) => [boxGeo(b - a, 2.22, 0.045, (a + b) / 2, Y + 1.12, -0.03)]), F.oak())
    const jamb = merged(DOORS.flatMap(([a, b]) => [boxGeo(0.05, 2.28, 0.17, a, Y + 1.14, -0.06), boxGeo(0.05, 2.28, 0.17, b, Y + 1.14, -0.06), boxGeo(b - a + 0.1, 0.05, 0.17, (a + b) / 2, Y + 2.27, -0.06)]), mats.black())
    const pulls = merged(DOORS.map(([, b]) => cylGeo(0.011, 0.5, b - 0.12, Y + 1.1, 0.03, 8)), mats.steel())
    this.doors = new THREE.Group().add(this.doors, jamb, pulls)
    add(this.doors)

    // ---- parede de topo: montantes → placas → ripado de carvalho com a marca ----
    const st: THREE.BufferGeometry[] = [boxGeo(0.08, 0.05, 9, x1, Y + 0.03, 4.5), boxGeo(0.08, 0.05, 9, x1, Y + RAW - 0.03, 4.5)]
    for (let z = 0.1; z < 9; z += 0.59) st.push(boxGeo(0.075, RAW, 0.035, x1, Y + RAW / 2, z))
    st.push(boxGeo(0.03, 0.05, 9, x1, Y + 1.3, 4.5))
    this.studs = merged(st, mats.galv())
    add(this.studs, box(0.08, RAW, 9, mats.concreteDark(), x1 + 0.5, Y + RAW / 2, 4.5))
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.026, RAW, 2.25 - 0.012), wallMat); b.position.set(x1 - 0.055, Y + RAW / 2, 1.125 + i * 2.25); b.receiveShadow = true; this.endBoards.push(b); add(b) }
    const sl: THREE.Matrix4[] = []
    for (let z = 0.06; z < 8.95; z += 0.085) sl.push(mat4(x1 - 0.1, Y + FIN / 2, z))
    this.slatN = sl.length
    this.slats = instances(new THREE.BoxGeometry(0.045, FIN, 0.048), F.oak(), sl)
    add(this.slats, )
    this.sign = logoPlane(3.1, '#141619', '#ff5a1f', true) as THREE.Mesh
    this.sign.rotation.y = -Math.PI / 2
    this.sign.position.set(x1 - 0.17, Y + 1.72, 3.9)
    const plate = box(0.03, 1.15, 3.3, new THREE.MeshStandardMaterial({ color: 0xf1f0ec, roughness: 0.5 }), 0, 0, 0)
    plate.position.set(x1 - 0.15, Y + 1.72, 3.9)
    this.sign.userData.plate = plate
    add(this.sign, plate)

    // ---- caixilho e vidro ----
    const fr: THREE.BufferGeometry[] = [boxGeo(LEN, 0.07, 0.16, cx, Y + 0.05, ZW), boxGeo(LEN, 0.1, 0.16, cx, Y + FIN - 0.02, ZW)]
    const panes: THREE.Matrix4[] = []
    const n = Math.round(LEN / T.bay)
    for (let i = 0; i <= n; i++) if (i !== 2) fr.push(boxGeo(0.055, FIN, 0.15, x0 + i * T.bay, Y + FIN / 2, ZW))
    const h = FIN - 0.12
    for (let i = 0; i < n; i++) if (i !== 1 && i !== 2) panes.push(mat4(x0 + (i + 0.5) * T.bay, Y + FIN / 2, ZW, 0, [T.bay - 0.05, h, 1]))
    add(merged(fr, mats.alu()))
    const gl = instances(new THREE.PlaneGeometry(1, 1), (() => { const k = mats.glass().clone(); (k as THREE.Material).side = THREE.DoubleSide; return k })(), panes)
    gl.castShadow = gl.receiveShadow = false
    add(gl)
    // duas folhas de correr: a abertura real por onde a câmera entra
    for (const i of [1, 2]) {
      const l = new THREE.Group()
      const w = T.bay
      l.add(merged([boxGeo(0.06, h, 0.05, -w / 2 + 0.03, 0, 0), boxGeo(0.06, h, 0.05, w / 2 - 0.03, 0, 0), boxGeo(w, 0.07, 0.05, 0, h / 2 - 0.035, 0), boxGeo(w, 0.07, 0.05, 0, -h / 2 + 0.035, 0)], mats.alu()))
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), gl.material as THREE.Material)
      l.add(p)
      l.position.set(x0 + (i + 0.5) * w, Y + FIN / 2, ZW + (i === 1 ? 0.06 : 0.11))
      l.userData = { x: l.position.x, d: i === 1 ? -1 : 1 }
      this.leaves.push(l); add(l)
    }

    // ---- instalações aparentes ----
    const S = this.services
    const spiral = (r: number, len: number, x: number, y: number, z: number) => { const a = [cylGeo(r, len, x, y, z, 28, 'x')]; for (let k = -len / 2; k < len / 2; k += 1.2) a.push(new THREE.TorusGeometry(r + 0.006, 0.012, 6, 28).rotateY(Math.PI / 2).translate(x + k, y, z)); return a }
    S.add(merged([...spiral(0.2, 22, cx, Y + 3.02, 2.2), ...spiral(0.13, 22, cx, Y + 3.1, 6.6), ...[-7, -1, 5, 11].map((x) => cylGeo(0.09, 2.2, x, Y + 3.05, 3.4, 18, 'z'))], mats.galv()))
    const tray: THREE.BufferGeometry[] = [boxGeo(LEN - 1, 0.06, 0.012, cx, Y + 3.1, 4.35), boxGeo(LEN - 1, 0.06, 0.012, cx, Y + 3.1, 4.75)]
    for (let x = x0 + 0.6; x < x1 - 0.5; x += 0.35) tray.push(boxGeo(0.025, 0.014, 0.4, x, Y + 3.08, 4.55))
    for (let x = x0 + 1; x < x1; x += 1.9) for (const z of [2.05, 2.35, 4.35, 4.75, 6.6]) tray.push(cylGeo(0.006, 0.36, x, Y + 3.25, z, 4))
    S.add(merged(tray, mats.galv()))
    S.add(merged([cylGeo(0.026, LEN - 1, cx, Y + 3.16, 5.5, 10, 'x'), ...[-8, -4, 0, 4, 8, 12].flatMap((x) => [cylGeo(0.015, 0.32, x, Y + 3.0, 5.5, 8), cylGeo(0.03, 0.012, x, Y + 2.84, 5.5, 10)])], mats.orangeDark()))
    const cab: THREE.BufferGeometry[] = []
    const r = rng(9)
    for (let i = 0; i < 9; i++) {
      const x = x0 + 3 + i * 2.5, z = 1 + r() * 6.4
      const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x, Y + RAW, z), new THREE.Vector3(x + 0.06, Y + RAW - 0.5, z + 0.05), new THREE.Vector3(x - 0.05, Y + RAW - 0.75 - r() * 0.4, z)])
      cab.push(new THREE.TubeGeometry(c, 12, 0.009, 5))
    }
    S.add(merged(cab, mats.black()))
    add(S)

    // ---- piso de carvalho: réguas instaladas uma a uma ----
    const pg = new THREE.BoxGeometry(1, 0.016, 1)
    const pm = new THREE.MeshStandardMaterial({ map: texture('oak_c'), roughness: 0.42, envMapIntensity: 0.9 })
    pm.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aUv;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2(uv.x * aUv.z + aUv.x, (uv.y * .94 + .03 + aUv.y) / 8.);')
    }
    const PW = 0.195, PL = 2.1
    const list: THREE.Matrix4[] = []
    const auv: number[] = []
    const r3 = rng(4)
    const rows = Math.floor(8.95 / PW)
    for (let j = 0; j < rows; j++) {
      let x = x0 - ((j * 0.77) % PL)
      while (x < x1) {
        const a = Math.max(x, x0 + 0.01), b = Math.min(x + PL, x1 - 0.12)
        if (b - a > 0.05) {
          this.pl.push({ x: (a + b) / 2, z: 0.04 + (j + 0.5) * PW, t: clamp(((a + b) / 2 - x0) / LEN) * 0.72 + (j / rows) * 0.2 + r3() * 0.05 })
          list.push(mat4((a + b) / 2, 0, 0.04 + (j + 0.5) * PW, 0, [b - a - 0.004, 1, PW - 0.003]))
          auv.push(r3(), Math.floor(r3() * 8), (b - a) / PL * 0.9)
        }
        x += PL
      }
    }
    pg.setAttribute('aUv', new THREE.InstancedBufferAttribute(new Float32Array(auv), 3))
    this.planks = instances(pg, pm, list)
    this.planks.castShadow = false
    this.planks.userData.base = list
    add(this.planks)

    // ---- forro: placas sobem até a cota, deixando rasgos de luz ----
    const bands: [number, number][] = [[0.02, 2.0], [2.12, 4.4], [4.52, 6.8], [6.92, 8.55]]
    const tm: THREE.Matrix4[] = []
    const tw = LEN / 12
    bands.forEach(([a, b], bi) => {
      for (let i = 0; i < 12; i++) { const x = x0 + (i + 0.5) * tw; this.tl.push({ x, z: (a + b) / 2, t: (i / 12) * 0.7 + bi * 0.08 }); tm.push(mat4(x, 0, (a + b) / 2, 0, [tw - 0.006, 1, b - a])) }
    })
    this.tiles = instances(new THREE.BoxGeometry(1, 0.03, 1), new THREE.MeshStandardMaterial({ color: 0xeeede9, roughness: 0.92 }), tm)
    this.tiles.userData.base = tm
    this.tiles.castShadow = false
    add(this.tiles)
    this.stripMat = new THREE.MeshStandardMaterial({ color: 0x22201d, emissive: 0xffe2bd, emissiveIntensity: 0 })
    for (const z of [2.06, 4.46, 6.86]) for (let i = 0; i < 6; i++) { const s = box(LEN / 6 - 0.02, 0.02, 0.09, this.stripMat.clone(), x0 + (i + 0.5) * (LEN / 6), Y + FIN + 0.035, z); s.castShadow = false; s.userData.i = i; this.strips.push(s); add(s) }

    // rodapé
    const bb: THREE.BufferGeometry[] = []
    let px = x0
    for (const [a, b] of [...DOORS, [x1, x1]]) { bb.push(boxGeo(a - px - 0.03, 0.09, 0.015, (a + px) / 2, Y + 0.08, 0.008)); px = b }
    this.base = merged(bb, mats.black())
    add(this.base)

    // ---- oclusão suave no encontro das superfícies ----
    const c = document.createElement('canvas'); c.width = 4; c.height = 64
    const q = c.getContext('2d')!; const gr = q.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.6, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,.75)'); q.fillStyle = gr; q.fillRect(0, 0, 4, 64)
    this.ao = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide })
    const strip = (w: number, d: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, d), this.ao)
    const a1 = strip(LEN, 0.9); a1.rotation.x = -Math.PI / 2; a1.rotation.z = Math.PI; a1.position.set(cx, Y + 0.036, 0.45); a1.scale.x = -1
    const a2 = strip(LEN, 0.6); a2.position.set(cx, Y + 0.33, 0.012)
    const a3 = strip(9, 0.9); a3.rotation.set(-Math.PI / 2, 0, Math.PI / 2); a3.position.set(x1 - 0.55, Y + 0.036, 4.5)
    a1.rotation.z = 0; a1.scale.set(1, -1, 1)
    add(a1, a2, a3)

    // ---- equipamentos da obra interna ----
    const gear = (o: THREE.Object3D, x: number, z: number, ry: number, out: number, y = 0) => { o.position.set(x, Y + 0.005 + y, z); o.rotation.y = ry; this.rawGear.push({ o, out }); add(o) }
    gear(F.ladder(2.35), -4.7, 1.55, 0.5, 0.55)
    gear(F.workLight(), -2.0, 1.25, -1.0, 0.42)
    gear(F.workLight(), 6.6, 1.6, -1.2, 0.42)
    gear(F.coil(), -2.7, 5.3, 0, 0.3)
    gear(F.boardStack(12), 1.2, 1.35, 0.03, 0.2)
    gear(F.boardStack(7), 9.2, 6.6, 0.5, 0.2)
    gear(F.scaffold(), 9.4, 2.6, 0.06, 0.48)
    gear(F.toolbox(), -4.0, 5.9, 0.5, 0.4)
    gear(F.bucket(), -3.1, 1.9, 0, 0.62)
    gear(F.bucket(mats.orangeDark()), -3.5, 1.45, 0, 0.62)
    gear(F.bucket(), 3.5, 2.3, 0, 0.62)
    gear(F.bucket(mats.graphite()), 5.4, 5.9, 0, 0.3)
    // sacos e perfis
    const bags = merged([[0, 0.09, 0, 0.1], [0.05, 0.25, 0.02, -0.15], [-0.03, 0.41, 0, 0.06]].map(([x, y, z, ry]) => new THREE.SphereGeometry(0.5, 16, 10).scale(0.64, 0.17, 0.4).rotateY(ry).translate(x, y, z) as THREE.BufferGeometry), new THREE.MeshStandardMaterial({ color: 0xb9b3a4, roughness: 0.95 }))
    gear(bags, 2.0, 5.9, 0.7, 0.3)
    const prof = merged([0, 1, 2, 3, 4, 5, 6].map((i) => boxGeo(3.4, 0.035, 0.07, i * 0.03, 0.03 + (i % 3) * 0.04, (i % 4) * 0.085)), mats.galv())
    gear(prof, 5.6, 7.3, -0.08, 0.3)
    const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-2, 1.4], [-2.9, 2.6], [-1.6, 3.8], [0.8, 3.4], [2.8, 4.6], [4.8, 3.2], [6.4, 1.9]].map(([x, z]) => new THREE.Vector3(x, 0.012, z))), 90, 0.009, 6), mats.orangeDark())
    gear(cord, 0, 0, 0, 0.3)
    const pail = merged([boxGeo(1.6, 0.02, 0.9, 0, 0.01, 0)], mats.ply())
    gear(pail, -6.4, 2.4, 0.4, 0.3)

    // ---- mobiliário ----
    const fur = (o: THREE.Object3D, x: number, z: number, ry: number, t: number, y = 0) => { o.position.set(x, Y + 0.03 + y, z); o.rotation.y = ry; this.furn.push({ o, t, y: o.position.y }); add(o) }
    fur(F.counter(4.4), -0.7, 1.75, 0, 0)
    for (let i = 0; i < 4; i++) fur(F.stool(), -2.1 + i * 0.95, 2.72, Math.PI + (i % 2) * 0.2, 0.1 + i * 0.02)
    fur(F.meetingTable(), 5.2, 4.25, 0, 0.22)
    const rug = box(3.4, 0.012, 2.5, new THREE.MeshStandardMaterial({ color: 0x77736b, roughness: 1 }))
    fur(rug, -0.9, 6.35, 0, 0.3)
    fur(F.sofa(), -0.9, 7.45, Math.PI, 0.36)
    fur(F.lowTable(), -0.9, 6.2, 0, 0.42)
    fur(F.armchair(), 0.75, 5.35, -2.5, 0.46)
    for (let i = 0; i < 3; i++) fur(F.desk(), 10.0 + i * 1.75 * 0 + (i > 0 ? 1.8 * i : 0) * 0.92, 1.35, 0, 0.5 + i * 0.03)
    for (let i = 0; i < 3; i++) fur(F.pendant(), 3.9 + i * 1.3, 4.25, 0, 0.56 + i * 0.03, 2.12)
    fur(F.plant(3, 1.8), -6.6, 0.7, 0, 0.6)
    fur(F.plant(8, 1.6), 2.6, 0.65, 0, 0.62)
    fur(F.plant(12, 1.9), 7.9, 7.4, 0, 0.64)
    const art = new THREE.Group()
    art.add(box(1.5, 1.0, 0.035, mats.black()), this.blueprint())
    fur(art, 6.2, 0.03, 0, 0.6, 1.55)
    const shelf = merged([0.95, 1.35].map((y) => boxGeo(3.4, 0.035, 0.26, 0, y, 0)).concat([boxGeo(0.16, 0.2, 0.12, -1.2, 1.07, 0), boxGeo(0.08, 0.26, 0.18, -0.9, 1.1, 0), boxGeo(0.05, 0.23, 0.17, -0.82, 1.08, 0), cylGeo(0.05, 0.14, 0.3, 1.04, 0), boxGeo(0.3, 0.04, 0.2, 0.9, 0.99, 0), boxGeo(0.26, 0.04, 0.18, 0.9, 1.03, 0), cylGeo(0.07, 0.2, -0.4, 1.47, 0), boxGeo(0.2, 0.28, 0.03, 0.8, 1.51, -0.05)]), F.oak())
    fur(shelf, -0.7, 0.14, 0, 0.12, 0.55)

    // luzes de trabalho / luz final (número constante para não recompilar materiais)
    for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xffc48a, 0, 14, 1.7); this.lights.push(l); g.add(l) }

    for (const [k, who, ph] of [['a', 'operator', 0], ['b', 'engineer', 2.2], ['c', 'foreman', 4]] as const) { const w = new Worker(who, ph); this.crew[k] = w; g.add(w.root); w.root.visible = false }
  }

  private drywall() {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.93 })
    const tx = texture('drywall_c')
    m.onBeforeCompile = (s) => {
      s.uniforms.uPaint = this.uPaint
      s.uniforms.tRaw = { value: tx }
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position,1.)).xyz; vWn = abs(mat3(modelMatrix) * normal);')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uPaint; uniform sampler2D tRaw; varying vec3 vWp; varying vec3 vWn;
        float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        {
          float a = vWn.z > .5 ? vWp.x : vWp.z; float y = vWp.y - ${Y.toFixed(2)};
          vec3 raw = texture2D(tRaw, vec2(a / 4.8, y / 2.44)).rgb;
          float joint = 1. - smoothstep(.0, .012, abs(y - 2.44)); raw = mix(raw, vec3(.74,.72,.67), joint);
          float prog = vWp.x - ${x0.toFixed(2)} + ns(vec2(a*2.2, y*1.1))*1.1 + ns(vec2(a*9., y*.8))*.5 + sin(y*6.)*.15;
          float f = uPaint * ${(LEN + 3).toFixed(2)};
          float mud = smoothstep(f + 4.2, f + 3., prog);
          float pt = smoothstep(f + .12, f - .12, prog);
          vec3 c = mix(raw, vec3(.80,.79,.76) * (.97 + .05*ns(vec2(a,y)*3.)), mud * .8 * step(.001, uPaint));
          diffuseColor.rgb = mix(c, vec3(.875,.868,.845), pt);
        }`)
    }
    return m
  }

  private blueprint() {
    const c = document.createElement('canvas'); c.width = 768; c.height = 512
    const x = c.getContext('2d')!
    x.fillStyle = '#f3f2ee'; x.fillRect(0, 0, 768, 512)
    x.strokeStyle = '#22262a'; x.lineWidth = 2
    for (let i = 0; i < 13; i++) x.strokeRect(150, 60 + i * 27, 250, 27)
    for (let i = 0; i <= 10; i++) { x.beginPath(); x.moveTo(150 + i * 25, 60); x.lineTo(150 + i * 25, 411); x.stroke() }
    x.strokeRect(130, 411, 290, 50)
    x.strokeStyle = '#ff5a1f'; x.lineWidth = 3
    x.beginPath(); x.moveTo(460, 60); x.lineTo(460, 461); x.moveTo(445, 60); x.lineTo(475, 60); x.moveTo(445, 461); x.lineTo(475, 461); x.stroke()
    x.fillStyle = '#22262a'; x.font = '600 24px "Archivo Variable", sans-serif'; x.fillText('ELEVAÇÃO SUL', 510, 90); x.fillText('ESC. 1:200', 510, 124)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.92), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }))
    m.position.z = 0.02
    return m
  }

  /**
   * a: transformação da obra (0 = bruto, 1 = piso, forro e pintura prontos)
   * f: mobiliário (0–1) · open: folhas de vidro · night: 0–1 para intensidade das luzes
   */
  update(a: number, f: number, open: number, night: number, time: number) {
    this.leaves.forEach((l) => { l.position.x = l.userData.x + l.userData.d * open * (T.bay - 0.08) })
    if (a !== this.lastA) {
      this.lastA = a
      this.uPaint.value = sseg(a, 0.24, 0.6)
      this.group.children.forEach(() => undefined)
      // placas do topo
      this.endBoards.forEach((b, i) => { const t = outCubic(seg(a, 0.08 + i * 0.035, 0.16 + i * 0.035)); b.visible = t > 0; b.position.x = x1 - 0.055 - (1 - t) * 1.4; b.position.y = Y + RAW / 2 + (1 - t) * 0.15 })
      // forro
      const ct = seg(a, 0.14, 0.46)
      const base = this.tiles.userData.base as THREE.Matrix4[]
      this.tl.forEach((o, i) => { const t = outCubic(seg(ct, o.t, o.t + 0.16)); this.m.copy(base[i]); this.m.setPosition(o.x, t <= 0 ? -999 : Y + FIN + 0.015 - (1 - t) * 1.5, o.z); this.tiles.setMatrixAt(i, this.m) })
      this.tiles.instanceMatrix.needsUpdate = true
      this.services.visible = ct < 1
      // piso
      const ft = seg(a, 0.5, 0.86)
      const pb = this.planks.userData.base as THREE.Matrix4[]
      this.pl.forEach((o, i) => { const t = outCubic(seg(ft, o.t, o.t + 0.05)); this.m.copy(pb[i]); this.m.setPosition(o.x + (1 - t) * 0.25, t <= 0 ? -999 : Y + 0.022 + (1 - t) * 0.42, o.z); this.planks.setMatrixAt(i, this.m) })
      this.planks.instanceMatrix.needsUpdate = true
      this.clads.forEach((c, i) => { const t = outCubic(seg(a, 0.3 + i * 0.04, 0.4 + i * 0.04)); c.visible = t > 0; c.scale.y = Math.max(0.001, t); c.position.y = Y + (FIN * t) / 2 })
      this.doors.visible = a > 0.62
      this.base.visible = a > 0.86
      const sn = Math.floor(sseg(a, 0.78, 0.97) * this.slatN)
      this.slats.count = sn
      this.slats.visible = sn > 0
      this.rawGear.forEach(({ o, out }) => { const t = seg(a, out, out + 0.05); o.visible = t < 1; o.scale.setScalar(1) })
    }
    const on = seg(a, 0.64, 0.8)
    this.strips.forEach((s) => { const k = clamp(on * 6 - (s.userData.i as number)); (s.material as THREE.MeshStandardMaterial).emissiveIntensity = k * lerp(1.6, 3.4, night); s.visible = a > 0.3 })
    this.furn.forEach(({ o, t, y }) => { const k = outCubic(seg(f, t, t + 0.12)); o.visible = k > 0; o.position.y = y + (1 - k) * 0.7 })
    const sg = outCubic(seg(f, 0.72, 0.86))
    this.sign.visible = sg > 0
    ;(this.sign.userData.plate as THREE.Object3D).visible = sg > 0
    ;(this.sign.material as THREE.MeshStandardMaterial).opacity = sg

    // luz: refletores de obra → iluminação arquitetônica
    const work = 1 - seg(a, 0.4, 0.46)
    const L = this.lights
    L[0].position.set(-1.9, Y + 1.75, 1.6); L[1].position.set(6.7, Y + 1.75, 2.0)
    L[0].color.setHex(0xffbd7d); L[1].color.copy(L[0].color)
    if (work > 0) { L[0].intensity = 34 * work; L[1].intensity = 30 * work }
    else { const k = on * lerp(0.45, 1, night) * 11; L[0].position.set(-4.5, Y + 1.75, 4.6); L[1].position.set(5.2, Y + 1.85, 4.3); L[0].color.setHex(0xffe0ba); L[1].color.setHex(0xffd9ab); L[0].intensity = L[1].intensity = k }
    L[2].position.set(0.4, Y + 1.8, 3.2); L[3].position.set(11, Y + 1.8, 4)
    L[2].color.setHex(0xffe0ba); L[3].color.setHex(0xffe0ba)
    L[2].intensity = L[3].intensity = on * lerp(0.4, 1, night) * 10

    // ---- equipe: aparições em time-lapse, cada uma ligada à etapa em curso ----
    const { a: A, b: B, c: C } = this.crew
    const S = (w: Worker, clip: 'overhead' | 'kneel' | 'hammer' | 'inspect' | 'survey' | 'direct', x: number, z: number, yaw: number, op: number, y = 0) => { w.fade(op); if (op > 0.02) { w.play(clip); w.at(x, Y + 0.03 + y, z, yaw); w.set(time) } }
    if (a < 0.13) S(A, 'hammer', 1.6, 0.75, Math.PI, 1 - seg(a, 0.09, 0.13))
    else if (a < 0.5) S(A, 'overhead', lerp(-1.4, 5.5, smooth(seg(a, 0.2, 0.45))), 3.6, 1.2, pulse(a, 0.14, 0.47, 0.1))
    else S(A, 'kneel', lerp(-3.2, 7.2, seg(a, 0.52, 0.82)), 4.6, -Math.PI / 2 + 0.5, pulse(a, 0.51, 0.86, 0.1))
    if (a < 0.24) S(B, 'inspect', 4.4, 5.9, -1.9, 1 - seg(a, 0.19, 0.24))
    else if (f <= 0.6) S(B, 'direct', 8.2, 5.4, -1.8, pulse(a, 0.3, 0.6, 0.12))
    else {
      const go = seg(f, 0.62, 0.92)
      const from = new THREE.Vector3(-7.2, Y + 0.03, 4.3), to = new THREE.Vector3(1.9, Y + 0.03, 3.65)
      B.fade(1)
      if (go < 1) { B.walkAlong(from, to, go * from.distanceTo(to) * 0.9999); B.root.position.y = Y + 0.03 } else S(B, 'inspect', to.x, to.z, 1.9, 1)
    }
    if (a > 0.24 && a < 0.62) S(C, 'hammer', lerp(-5.5, 6.4, seg(a, 0.28, 0.58)), 0.95, Math.PI, pulse(a, 0.25, 0.6, 0.1))
    else S(C, 'survey', 9.2, 5.6, 0.5, a < 0.24 ? 0 : seg(f, 0.8, 0.9))
  }
}
