import * as THREE from 'three'
import { hdri, model } from '../assets'
import { livery, mats, worldUV } from '../materials'
import { box, corrugated, glyphGeo, logoPlane, makeGate } from '../parts/kit'
import { GLYPHS, LOGO_W } from '../../data/logo'
import { clamp, lerp, outBack, outCubic, seg, smooth, sseg, track } from '../../lib/math'
import { local } from '../../data/journey'
import { fitFov, type Frame, type SceneModule } from '../scene'
import { quality } from '../../lib/quality'
import { texture } from '../assets'

const LH = 4.2 // altura das letras (m)
const LY = 31.5 // centro da marca
const K = LH / 100
const JIB = 39.75
const GATE_X = 78

/** Prólogo: a marca é montada pelo guindaste, embarca no caminhão e segue até o portão do canteiro. */
export class Prologue implements SceneModule {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(28, 1.6, 0.1, 500)
  exposure = 1
  toneMapping = THREE.NeutralToneMapping
  private letters: THREE.Group[] = []
  private x = new THREE.Group()
  private bars: THREE.Mesh[] = []
  private crane: THREE.Object3D
  private trolley: THREE.Object3D
  private cable: THREE.Object3D
  private hook: THREE.Object3D
  private slings: THREE.Mesh[] = []
  private truck: THREE.Object3D
  private wheels: THREE.Object3D[] = []
  private gate = makeGate()
  private key = new THREE.DirectionalLight(0xffe6cf, 3)
  private rim = new THREE.DirectionalLight(0x9db9ff, 1.6)
  private warm = new THREE.SpotLight(0xff5a1f, 900, 60, 0.5, 0.95, 1.6)
  private hemi = new THREE.HemisphereLight(0xffffff, 0x33302c, 0.3)
  private wall: THREE.Mesh
  private floor: THREE.Mesh
  private beyond: THREE.Mesh
  private bg = new THREE.Color()
  private dark = new THREE.Color(0x0a0b0c)
  private pale = new THREE.Color(0xe4e6e6)
  private xX: number

  constructor(gl: THREE.WebGLRenderer) {
    gl.localClippingEnabled = true
    const s = this.scene
    s.background = this.bg
    s.fog = new THREE.Fog(0x0a0b0c, 40, 150)
    s.environment = hdri('studio')
    s.add(this.key, this.key.target, this.rim, this.rim.target, this.warm, this.warm.target, this.hemi)
    this.key.castShadow = true
    this.key.shadow.mapSize.setScalar(Math.min(2048, quality.shadow))
    Object.assign(this.key.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 90 })
    this.key.shadow.bias = -0.0004
    this.key.shadow.normalBias = 0.03

    // guindaste real, pintado de laranja AURIX
    this.crane = model('machinery/tower-crane.glb').clone(true)
    livery(this.crane, 0xf54d02, { all: true, rough: 0.55 })
    this.crane.rotation.y = Math.PI / 2
    this.crane.position.set(-17.2, 0, -0.1)
    s.add(this.crane)
    this.trolley = this.crane.getObjectByName('trolley')!
    this.cable = this.crane.getObjectByName('hoist_cable')!
    this.hook = this.crane.getObjectByName('hook_block')!

    // parede de concreto ao fundo: recebe a luz rasante e a sombra das letras
    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(130, 60), worldUV(new THREE.MeshStandardMaterial({ color: 0x3a3c40, map: texture('concrete_c'), normalMap: texture('concrete_n'), roughnessMap: texture('concrete_r'), roughness: 1, normalScale: new THREE.Vector2(1.6, 1.6), transparent: true }), 7))
    this.wall.position.set(0, 34, -8)
    this.wall.receiveShadow = true
    s.add(this.wall)

    // letras em chapa
    const face = new THREE.MeshStandardMaterial({ color: 0xe8e8e3, metalness: 0.55, roughness: 0.36, roughnessMap: texture('concrete_r') })
    const accent = new THREE.MeshStandardMaterial({ color: 0xf04e06, metalness: 0, roughness: 0.85, envMapIntensity: 0.45 })
    const x0 = (-LOGO_W / 2) * K
    GLYPHS.forEach((g, gi) => {
      const grp = gi === 4 ? this.x : new THREE.Group()
      grp.position.set(x0 + (g.x + g.w / 2) * K, LY, 0)
      g.solids.forEach((o, i) => {
        const m = new THREE.Mesh(glyphGeo(g, i, LH, o.accent ? 0.62 : 0.5), o.accent ? accent : face)
        if (o.accent) m.position.z = 0.06
        m.castShadow = m.receiveShadow = true
        grp.add(m)
        if (gi === 4) this.bars.push(m)
      })
      s.add(grp)
      if (gi < 4) this.letters.push(grp)
    })
    this.xX = this.x.position.x
    // placa de nó e parafusos: o X é uma ligação estrutural
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 6).rotateX(Math.PI / 2), mats.graphite())
    plate.position.z = 0.4
    plate.name = 'plate'
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 6).rotateX(Math.PI / 2), mats.steel()); b.position.set(Math.cos((i * Math.PI) / 3) * 0.32, Math.sin((i * Math.PI) / 3) * 0.32, 0.06); plate.add(b) }
    this.x.add(plate)
    for (const k of [-1, 1]) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6).translate(0, 0.5, 0), mats.black())
      l.userData.k = k
      this.slings.push(l)
      this.scene.add(l)
    }

    // caminhão com a carga
    this.truck = model('vehicles/dump-truck.glb').clone(true)
    livery(this.truck, 0x1d2023, { tint: { front_frame: 0xf54d02 }, rough: 0.7 })
    this.truck.rotation.y = Math.PI / 2
    this.truck.traverse((o) => { if (/^wheel_..$/.test(o.name)) this.wheels.push(o) })
    const lg = logoPlane(3.5)
    lg.position.set(1.62, 2.42, -1.15); lg.rotation.y = Math.PI / 2
    this.truck.add(lg)
    s.add(this.truck)

    // piso e guindastes distantes
    this.floor = box(420, 1, 60, new THREE.MeshStandardMaterial({ color: 0x141618, roughness: 0.9, envMapIntensity: 0.25 }), 60, -0.5, 0)
    this.floor.castShadow = false
    s.add(this.floor)
    const ghost = new THREE.MeshBasicMaterial({ color: 0xc9cccd })
    for (const [x, z, r, k] of [[30, -70, 0.6, 0.9], [78, -95, 2.2, 1.1], [-8, -100, -0.7, 0.8]]) {
      const g = model('machinery/tower-crane.glb').clone(true)
      g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = ghost; m.castShadow = false } })
      g.position.set(x, 0, z); g.rotation.y = r; g.scale.setScalar(k)
      s.add(g)
    }

    // tapume e portão
    this.gate.group.position.set(GATE_X, 0, 0)
    this.gate.group.rotation.y = -Math.PI / 2
    s.add(this.gate.group)
    const sheet = new THREE.MeshStandardMaterial({ color: 0x131518, metalness: 0.5, roughness: 0.55, side: THREE.DoubleSide })
    for (const k of [-1, 1]) {
      const f = new THREE.Mesh(corrugated(40, 8.4, 0.36, 0.07), sheet)
      f.rotation.y = -Math.PI / 2
      f.position.set(GATE_X + 0.25, 0, k * 29.2)
      s.add(f)
    }
    // luz do canteiro que vaza pela fresta
    this.beyond = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: 0xf4d9bd, fog: false }))
    this.beyond.rotation.y = -Math.PI / 2
    this.beyond.position.set(GATE_X + 7, 10, 0)
    s.add(this.beyond)
  }

  update({ p, time, aspect, intro = 1 }: Frame) {
    const h = local(p, 'hero')
    const m = local(p, 'manifest')
    const g = local(p, 'gate')
    const s = this.scene

    // ---- montagem da marca (tempo) ----
    const I = intro
    const [A, U, R, L] = this.letters
    const e = (a: number, b: number) => outCubic(seg(I, a, b))
    const x0 = (-LOGO_W / 2) * K
    const base = (i: number) => x0 + (GLYPHS[i].x + GLYPHS[i].w / 2) * K
    const lift = sseg(h, 0.35, 1) // letras permanecem no pórtico enquanto o X desce
    A.position.set(base(0) - (1 - e(0.05, 0.5)) * 26, LY, 0)
    U.position.set(base(1), LY - (1 - e(0.15, 0.55)) * 14, 0)
    const rr = e(0.22, 0.62)
    R.position.set(base(2) - GLYPHS[2].w * K * 0.5 * (1 - Math.cos((1 - rr) * 1.6)), LY, -(1 - rr) * 2)
    R.rotation.y = (1 - rr) * -1.6
    const ii = Math.max(0.001, e(0.3, 0.66))
    L.scale.y = ii
    L.position.set(base(3), LY + (LH / 2) * (1 - ii), 0)
    ;[A, U, R, L].forEach((k) => { k.visible = m < 0.45 })
    const f1 = smooth(seg(I, 0.42, 0.8))
    const f2 = seg(I, 0.58, 0.96)
    this.bars[0].position.set((1 - f1) * 7, (1 - f1) * 5, 0)
    this.bars[1].position.set(-(1 - f1) * 1, -(1 - f1) * 9, 0)
    this.bars[2].position.set(0, (1 - outBack(f2, 0.5)) * 9, 0.06)
    this.bars[2].rotation.z = (1 - smooth(f2)) * 0.72
    const plate = this.x.getObjectByName('plate')!
    const pl = seg(I, 0.9, 1)
    plate.scale.setScalar(Math.max(0.001, outBack(pl, 1.6)))
    plate.rotation.z = (1 - pl) * 2.2

    // ---- içamento e viagem ----
    const drop = smooth(seg(m, 0, 0.27))
    const bedY = 3.05 + LH / 2
    const release = sseg(m, 0.28, 0.34)
    const drive = seg(m, 0.33, 1)
    const travel = 62 * (drive < 0.12 ? (drive * drive) / 0.24 : drive - 0.06) / 0.94 + sseg(g, 0, 0.4) * 4
    const sway = Math.sin(time * 1.1) * 0.012 * (1 - release) + Math.sin(drop * Math.PI * 3) * 0.02 * (1 - drop)
    const ty = lerp(LY, bedY, drop)
    const truckX = this.xX + 1.15 + travel
    this.truck.position.x = truckX
    this.wheels.forEach((w) => { w.rotation.x = travel / 0.83 })
    const bump = Math.sin(travel * 2.1) * 0.008 * (drive > 0 && drive < 1 ? 1 : 0)
    this.x.position.set(this.xX + travel * 1, ty + bump, 0)
    this.x.rotation.z = sway + (release > 0 ? bump * 0.5 : 0)
    this.truck.position.y = bump * 0.6

    // guindaste: carro e cabo seguem a carga
    const reach = this.xX + 17.2
    this.trolley.position.z = reach
    const hookY = lerp(ty + LH / 2 + 2.6, 30, release * 0.7 + 0)
    const cableTop = JIB + 0.45 - 0.7
    const drop0 = 16.2
    const need = cableTop - hookY - 1.6
    this.hook.position.y = -(need + 0.7)
    this.cable.scale.y = Math.max(0.02, need / (drop0 - 0.7))
    const hy = JIB + 0.45 - (need + 0.7) - 1.55
    this.slings.forEach((l) => {
      const k = l.userData.k as number
      const a = new THREE.Vector3(this.xX, hy, -3.4 * 0)
      const b = new THREE.Vector3(this.xX + k * 1.78 + travel, ty + LH / 2 - 0.1, 0)
      l.visible = release < 0.02 && I > 0.55
      l.position.copy(b)
      const d = a.clone().sub(b)
      l.scale.set(1, d.length(), 1)
      l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
    })
    this.crane.visible = m < 0.72

    // ---- luz: do estúdio noturno ao branco de arquitetura ----
    const day = sseg(m, 0.06, 0.3)
    const gateDark = sseg(g, 0.05, 0.6)
    this.bg.copy(this.dark).lerp(this.pale, day)
    const fog = s.fog as THREE.Fog
    fog.color.copy(this.bg)
    fog.near = lerp(60, 46, day); fog.far = lerp(200, 135, day)
    ;(this.wall.material as THREE.MeshStandardMaterial).opacity = 1 - sseg(m, 0.03, 0.17)
    this.wall.visible = m < 0.17
    s.environmentIntensity = lerp(lerp(0.3, 0.62, day), 0.35, gateDark)
    this.hemi.intensity = lerp(lerp(0.12, 0.8, day), 0.25, gateDark)
    const cx = lerp(0, truckX, drop)
    this.key.position.set(cx - 15 + 3 * Math.sin(time * 0.08), ty + 14, 17)
    this.key.target.position.set(cx, ty - 1, 0)
    this.key.intensity = lerp(lerp(3.0, 1.9, day), 0.7, gateDark)
    this.rim.position.set(cx + 18, ty + 6, -6); this.rim.target.position.set(cx, ty, 0)
    this.rim.intensity = lerp(1.6, 0.5, day)
    this.warm.position.set(14, LY - 9, -2.5); this.warm.target.position.set(-3, LY + 1, -8)
    this.warm.intensity = 420 * (1 - day) * smooth(seg(I, 0.3, 1))
    ;((this.floor as THREE.Mesh).material as THREE.MeshStandardMaterial).color.setHex(0x101214)

    // ---- câmera ----
    const narrow = clamp((1.5 - aspect) / 1)
    const open = 1 - smooth(seg(I, 0, 1))
    // três momentos: marca → perseguição lateral no nível do chão → aproximação do portão
    const c = track(m, [
      [0, 0.4, LY + 1.75, 43, 0.4, LY + 1.75, 0],
      [0.27, this.xX + 0.6, 4.0, 33, this.xX + 0.6, 3.6, 0],
      [0.36, this.xX + 1.5, 0.75, 37, this.xX + 1.5, 0.75, 0],
      [1, 0, 0.75, 37, 0, 0.75, 0],
    ])
    if (m > 0.36) { c[0] = c[3] = truckX - 0.5 + sseg(m, 0.4, 1) * 1.2 }
    const cam = this.camera
    const px = Math.sin(time * 0.13) * 0.35 * (1 - drop)
    const pos = new THREE.Vector3(c[0] + px, c[1] + open * 2.2 - lift * 0, c[2] + open * -9)
    const look = new THREE.Vector3(c[3], c[4] + open * 1.2, c[5])
    if (g > 0) {
      const k = track(g, [
        [0, 0, 0, 0, 0, 0, 0],
        [0.42, 1, 0, 0, 0, 0, 0],
        [1, 1, 1, 0, 0, 0, 0],
      ])
      const back = new THREE.Vector3(truckX - 17, 3.4, 8.5)
      const near = new THREE.Vector3(GATE_X - 9.5, 4.2, 0)
      pos.lerp(back, k[0]).lerp(near, k[1])
      look.lerp(new THREE.Vector3(GATE_X, 3.6, 0), k[0]).lerp(new THREE.Vector3(GATE_X, 4.2, 0), k[1])
      this.truck.position.z = -sseg(g, 0.3, 0.75) * 12
      this.truck.rotation.y = Math.PI / 2 + sseg(g, 0.25, 0.7) * 0.75
      this.x.visible = this.truck.visible = g < 0.8
      this.x.position.z = this.truck.position.z
      this.x.rotation.y = this.truck.rotation.y - Math.PI / 2
    } else {
      this.truck.position.z = this.x.position.z = 0
      this.truck.rotation.y = Math.PI / 2
      this.x.rotation.y = 0
      this.x.visible = true
      this.truck.visible = m > 0.02
    }
    cam.position.copy(pos)
    cam.lookAt(look)
    // no plano sequência lateral o horizonte sobe: a faixa técnica HTML ocupa a metade de baixo
    const band = sseg(m, 0.27, 0.4) * (1 - sseg(g, 0, 0.3))
    cam.fov = fitFov(28, aspect, 16 / 9, lerp(0.72, 0.45, sseg(m, 0.05, 0.36)) * (1 - gateDark * 0.8))
    cam.aspect = aspect
    cam.setViewOffset(1000 * aspect, 1000, 0, band * lerp(40, 60, narrow), 1000 * aspect, 1000)
    this.gate.open(sseg(g, 0.84, 1) * 0.012)
    this.gate.group.visible = m > 0.5
    this.beyond.visible = g > 0.7
    this.exposure = lerp(1.02, 0.98, day)
  }
}
