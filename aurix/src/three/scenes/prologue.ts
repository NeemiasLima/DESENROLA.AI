import * as THREE from 'three'
import { hdri, model, texture } from '../assets'
import { livery, mats, worldUV } from '../materials'
import { corrugated, glyphGeo, instances, makeGate, mat4 } from '../parts/kit'
import { BOX, MID, Rig, spreader } from '../parts/rig'
import { GLYPHS, LOGO_W } from '../../data/logo'
import { clamp, lerp, outBack, outCubic, seg, smooth, sseg, track } from '../../lib/math'
import { at, CHAPTERS, local } from '../../data/journey'
import { fitFov, type Frame, type SceneModule } from '../scene'
import { quality } from '../../lib/quality'

const LH = 4.2 // altura das letras (m)
const LY = 31.5 // centro da marca
const K = LH / 100
const JIB = 39.75
const GATE_X = 158
const STAMP = 0.36 // escala da marca aplicada no contêiner
const X0 = -BOX.x // posição do para-choque com o contêiner centrado em x = 0
const X1 = GATE_X - 19
const [LM, LG] = ['manifest', 'gate'].map((k) => CHAPTERS.find((c) => c[0] === k)![1])
const ROAD = 0x17191c

/**
 * Prólogo em um só plano: a marca é montada pelo guindaste, vira a identidade do contêiner,
 * embarca na carreta, viaja de perfil, é vista de cima na estrada e chega ao portão do canteiro.
 */
export class Prologue implements SceneModule {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(28, 1.6, 0.1, 500)
  exposure = 1
  stops = [at('hero', 0.6), at('hero', 0.9), ...[0.02, 0.05, 0.08, 0.14, 0.32, 0.5, 0.72, 0.9].map((t) => at('manifest', t)), at('gate', 0.2), at('gate', 0.85)]
  toneMapping = THREE.NeutralToneMapping
  private brand = new THREE.Group()
  private letters: THREE.Group[] = []
  private x = new THREE.Group()
  private bars: THREE.Mesh[] = []
  private crane: THREE.Object3D
  private trolley: THREE.Object3D
  private cable: THREE.Object3D
  private hook: THREE.Object3D
  private slings: THREE.Mesh[] = []
  private ropes: THREE.Mesh[] = []
  private rig: Rig
  private spread = spreader()
  private gate = makeGate()
  private key = new THREE.DirectionalLight(0xffe6cf, 3)
  private rim = new THREE.DirectionalLight(0x9db9ff, 1.6)
  private warm = new THREE.SpotLight(0xff5a1f, 900, 60, 0.5, 0.95, 1.6)
  private hemi = new THREE.HemisphereLight(0xffffff, 0x33302c, 0.3)
  private wall: THREE.Mesh
  private ground: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  private road: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  private lanes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  private words: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  private beyond: THREE.Mesh
  private bg = new THREE.Color()
  private dark = new THREE.Color(0x0a0b0c)
  private pale = new THREE.Color(0xe4e6e6)
  private xX: number
  private face!: THREE.MeshStandardMaterial
  private steel = new THREE.Color(0xe8e8e3)
  private ink = new THREE.Color(0x101214)
  private shadowKey = ''
  private v = new THREE.Vector3()
  private w = new THREE.Vector3()
  private up = new THREE.Vector3(0, 1, 0)

  constructor(gl: THREE.WebGLRenderer) {
    gl.localClippingEnabled = true
    this.rig = new Rig(gl)
    const s = this.scene
    s.background = this.bg
    s.fog = new THREE.Fog(0x0a0b0c, 60, 200)
    s.environment = hdri('studio')
    s.add(this.key, this.key.target, this.rim, this.rim.target, this.warm, this.warm.target, this.hemi)
    this.key.castShadow = true
    this.key.shadow.mapSize.setScalar(Math.min(2048, quality.shadow))
    Object.assign(this.key.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 90 })
    this.key.shadow.bias = -0.0004
    this.key.shadow.normalBias = 0.03
    this.key.shadow.autoUpdate = false // só a marca projeta sombra: o mapa é refeito apenas quando ela se move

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
    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(130, 90), worldUV(new THREE.MeshStandardMaterial({ color: 0x3a3c40, map: texture('concrete_c'), normalMap: texture('concrete_n'), roughnessMap: texture('concrete_r'), roughness: 1, normalScale: new THREE.Vector2(1.6, 1.6), transparent: true }), 7))
    this.wall.position.set(0, 19, -8)
    this.wall.receiveShadow = true
    s.add(this.wall)

    // letras em chapa
    const face = new THREE.MeshStandardMaterial({ color: 0xe8e8e3, metalness: 0.55, roughness: 0.36, roughnessMap: texture('concrete_r') })
    this.face = face
    const accent = new THREE.MeshStandardMaterial({ color: 0xf04e06, metalness: 0, roughness: 0.85, envMapIntensity: 0.45 })
    const x0 = (-LOGO_W / 2) * K
    GLYPHS.forEach((g, gi) => {
      const grp = gi === 4 ? this.x : new THREE.Group()
      grp.position.set(x0 + (g.x + g.w / 2) * K, 0, 0)
      g.solids.forEach((o, i) => {
        const m = new THREE.Mesh(glyphGeo(g, i, LH, o.accent ? 0.62 : 0.5), o.accent ? accent : face)
        if (o.accent) m.position.z = 0.06
        m.castShadow = m.receiveShadow = true
        grp.add(m)
        if (gi === 4) this.bars.push(m)
      })
      this.brand.add(grp)
      if (gi < 4) this.letters.push(grp)
    })
    this.brand.position.y = LY
    s.add(this.brand)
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

    for (let i = 0; i < 4; i++) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 6).translate(0, 0.5, 0), mats.black())
      this.ropes.push(l); s.add(l)
    }

    // carreta com o contêiner da marca
    s.add(this.rig.root, this.rig.cargo, this.spread)

    // mundo branco sem horizonte: piso e fundo têm exatamente a mesma cor
    const flat = (c: number) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: false })
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 500).rotateX(-Math.PI / 2), flat(0xe4e6e6))
    this.ground.position.y = -0.03
    this.road = new THREE.Mesh(new THREE.PlaneGeometry(900, 1).rotateX(-Math.PI / 2), flat(ROAD))
    this.road.position.y = -0.01
    const dash: THREE.Matrix4[] = []
    for (let x = -60; x < GATE_X - 3; x += 9) for (const k of [-1, 1]) dash.push(mat4(x, 0, k * 2.15))
    this.lanes = instances(new THREE.PlaneGeometry(3.4, 0.16).rotateX(-Math.PI / 2), flat(0x8d9094), dash) as unknown as typeof this.lanes
    this.lanes.castShadow = this.lanes.receiveShadow = false
    this.lanes.position.y = 0.004
    s.add(this.ground, this.road, this.lanes)

    // palavras gigantes ao fundo, na mesma perspectiva do caminhão
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 150
    const c2 = cv.getContext('2d')!; c2.fillStyle = '#d8dbdb'; c2.font = '800 150px "Archivo Variable", Arial, sans-serif'; c2.textBaseline = 'alphabetic'
    const phrase = 'ENGENHARIA  ESTRUTURA  OBRA'
    c2.setTransform(2048 / c2.measureText(phrase).width, 0, 0, 1.36, 0, 0); c2.fillText(phrase, 0, 109)
    const ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 4
    this.words = new THREE.Mesh(new THREE.PlaneGeometry(150, 11), new THREE.MeshBasicMaterial({ map: ct, transparent: true, toneMapped: false, fog: false, depthWrite: false }))
    this.words.position.set(92, 5.4, -30)
    s.add(this.words)

    // tapume e portão
    this.gate.group.position.set(GATE_X, 0, 0)
    this.gate.group.rotation.y = -Math.PI / 2
    s.add(this.gate.group)
    const sheet = new THREE.MeshStandardMaterial({ color: 0x131518, metalness: 0.5, roughness: 0.55, side: THREE.DoubleSide })
    for (const k of [-1, 1]) {
      const f = new THREE.Mesh(corrugated(40, 8.4, 0.36, 0.07), sheet)
      f.position.set(k * 29.2, 0, -0.25)
      this.gate.group.add(f)
    }
    // luz do canteiro que vaza pela fresta
    this.beyond = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: 0xf4d9bd, fog: false }))
    this.beyond.rotation.y = -Math.PI / 2
    this.beyond.position.set(GATE_X + 7, 10, 0)
    s.add(this.beyond)
  }

  /** cabo reto entre dois pontos */
  private rope(l: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3) {
    l.position.copy(from)
    const d = this.w.copy(to).sub(from)
    l.scale.set(1, d.length(), 1)
    l.quaternion.setFromUnitVectors(this.up, d.normalize())
  }

  update({ p, time, aspect, intro = 1 }: Frame) {
    const h = local(p, 'hero')
    const m = local(p, 'manifest')
    const g = local(p, 'gate')
    const s = this.scene
    const narrow = clamp((1.5 - aspect) / 1)

    // ---- montagem da marca (tempo) ----
    const I = intro
    const [A, U, R, L] = this.letters
    const e = (a: number, b: number) => outCubic(seg(I, a, b))
    const x0 = (-LOGO_W / 2) * K
    const base = (i: number) => x0 + (GLYPHS[i].x + GLYPHS[i].w / 2) * K
    A.position.set(base(0) - (1 - e(0.05, 0.5)) * 26, 0, 0)
    U.position.set(base(1), -(1 - e(0.15, 0.55)) * 14, 0)
    const rr = e(0.22, 0.62)
    R.position.set(base(2) - GLYPHS[2].w * K * 0.5 * (1 - Math.cos((1 - rr) * 1.6)), 0, -(1 - rr) * 2)
    R.rotation.y = (1 - rr) * -1.6
    const ii = Math.max(0.001, e(0.3, 0.66))
    L.scale.y = ii
    L.position.set(base(3), (LH / 2) * (1 - ii), 0)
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

    // ---- o contêiner chega pelo guindaste, recebe a marca e desce na carreta ----
    const bring = sseg(h, 0.4, 1)
    const stamp = sseg(m, 0.0, 0.075)
    const drop = sseg(m, 0.06, 0.225)
    const release = sseg(m, 0.235, 0.29)
    // viagem contínua do carregamento ao portão, medida em telas de rolagem
    const t = seg(m * LM + g * LG, 0.27 * LM, LM + 0.42 * LG)
    const ez = 0.16
    const trip = (t < ez ? (t * t) / (2 * ez) : t > 1 - ez ? 1 - ez - ((1 - t) * (1 - t)) / (2 * ez) : t - ez / 2) / (1 - ez)
    const arrive = outCubic(seg(m, 0.07, 0.2))
    const truckX = X0 - (1 - arrive) * 44 + trip * (X1 - X0)
    const road = truckX - X0 + 44
    const bump = trip > 0 && trip < 1 ? Math.sin(road * 1.9) * 0.006 : 0
    this.rig.root.visible = m > 0.055 && g < 0.86
    this.rig.root.position.x = truckX
    this.rig.roll(road)

    const hangX = (1 - bring) * 27
    const sway = Math.sin(time * 1.1) * 0.006 * (1 - release) * (1 - drop)
    const cy = lerp(LY - BOX.H / 2, BOX.y, drop) // piso do contêiner
    const cz = lerp(-1.75, 0, stamp)
    const cargo = this.rig.cargo
    cargo.visible = h > 0.38 && g < 0.86
    cargo.position.set(release > 0 ? truckX + BOX.x : hangX, cy + bump, cz)
    cargo.rotation.z = sway
    const bs = lerp(1, STAMP, stamp)
    this.brand.scale.set(bs, bs, lerp(1, 0.07, stamp))
    this.brand.position.set(cargo.visible && stamp > 0 ? cargo.position.x * stamp : 0, stamp > 0 ? lerp(LY, cy + BOX.H / 2 + 0.03, stamp) + bump : LY, stamp * (BOX.W / 2 + 0.012))
    this.brand.visible = g < 0.86
    this.face.color.copy(this.steel).lerp(this.ink, stamp) // chapa clara no escuro, tinta grafite no contêiner
    this.face.metalness = lerp(0.55, 0.05, stamp)

    // guindaste: carro e cabo seguem primeiro o X, depois o contêiner
    const off = sseg(h, 0.02, 0.38)
    const tx = h < 0.4 ? lerp(this.xX, 27, off) : hangX
    this.trolley.position.z = tx + 17.2
    const load = h >= 0.4
    const top = cy + BOX.H // teto do contêiner
    const lift = release * 26
    const hookY = load ? top + 3.1 + lift : lerp(LY + LH / 2 + 2.6, LY + 6, off)
    const cableTop = JIB + 0.45 - 0.7
    const need = Math.max(0.4, cableTop - hookY - 1.6)
    this.hook.position.y = -(need + 0.7)
    this.cable.scale.y = need / (16.2 - 0.7)
    const hy = JIB + 0.45 - (need + 0.7) - 1.55
    this.slings.forEach((l) => {
      l.visible = I > 0.55 && h < 0.02
      if (l.visible) this.rope(l, this.v.set(this.xX + (l.userData.k as number) * 1.78, LY + LH / 2 - 0.1, 0), new THREE.Vector3(this.xX, hy, 0))
    })
    this.crane.visible = m < 0.36
    this.spread.visible = load && m < 0.36
    if (this.spread.visible) this.spread.position.set(hangX, top + lift, cz)
    this.ropes.forEach((l, i) => {
      l.visible = this.spread.visible
      if (l.visible) this.rope(l, this.v.set(hangX + (i & 1 ? 1 : -1) * (i > 1 ? 4.6 : 4.6), top + lift + 0.38, cz + (i > 1 ? 0.42 : -0.42)), new THREE.Vector3(hangX, hy, 0))
    })

    // ---- câmera em órbita: perfil → vista de cima → atrás do caminhão → portão ----
    const q = m + g
    const side = lerp(0, 0.5, narrow)
    //            q     giro           inclinação  dist  altura de quadro (m)  alvo y  abertura lateral (mobile)
    const o = track(q, [
      [0, 0, 0, 43, 21.4, LY + 1.75, 0.5],
      [0.075, 0, 0, 40, 19.9, LY + 0.4, 0.5],
      [0.215, side * 0.6, 0.012, 35, 17.4, 2.6, 0.44],
      [0.30, side, 0.02, 33, 16.4, 0.75, lerp(0.38, 0.44, narrow)],
      [0.66, side * 0.8, 0.02, 33, 16.4, 0.75, lerp(0.38, 0.42, narrow)],
      [0.735, 0, 0.75, 42, 21, 1.0, 0.3],
      [0.79, 0, 1.5607, 56, 28, 1.0, 0.24],
      [0.86, -Math.PI / 2, 1.5607, 64, 32, 1.0, 0.22],
      [1, -Math.PI / 2, 1.5607, 64, 32, 1.0, 0.22],
      [1.32, -Math.PI / 2, 0.62, 48, 24, 2.4, 0.2],
      [1.7, -Math.PI / 2, 0.13, 20, 10, 4.2, 0.12],
      [2, -Math.PI / 2, 0, 9.5, 4.737, 4.2, 0.09],
    ])
    const [yaw, pitch, dist, frameH, ty, keep] = o
    const open = 1 - smooth(seg(I, 0, 1))
    const lead = sseg(m, 0.08, 0.2)
    const tgx = lerp(lerp(0.4, truckX + MID + 1.6 * (1 - sseg(m, 0.26, 0.4)), lead), GATE_X, sseg(g, 0.02, 0.62))
    const cam = this.camera
    cam.rotation.order = 'YXZ'
    cam.rotation.set(-pitch, yaw, 0)
    const vis = frameH * (aspect < 16 / 9 ? 1 + (16 / 9 / aspect - 1) * keep : 1)
    const level = sseg(q, 0.12, 0.3) * (1 - sseg(q, 0.66, 0.735))
    const yy = ty * (1 - level) + vis * lerp(0.05, 0.03, narrow) * level
    const breathe = Math.sin(time * 0.13) * 0.35 * (1 - lead)
    cam.position.set(tgx + Math.sin(yaw) * Math.cos(pitch) * dist + breathe, yy + Math.sin(pitch) * dist + open * 2.2, Math.cos(yaw) * Math.cos(pitch) * dist - open * 9)
    if (open > 0) cam.lookAt(tgx, ty + open * 1.2, 0)
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(vis / 2 / dist))
    if (q >= 2) cam.fov = fitFov(28, aspect, 16 / 9, 0.09)
    cam.aspect = aspect
    // no celular a estrada corre à direita e o texto ocupa a esquerda
    const shift = narrow * 0.2 * sseg(q, 0.76, 0.86) * (1 - sseg(q, 1.0, 1.25))
    // na abertura o letreiro sobe e deixa a metade de baixo da tela livre para o texto
    const rise = lerp(0.035, 0.215, narrow) * (1 - sseg(q, 0.02, 0.12))
    cam.setViewOffset(1000 * aspect, 1000, -shift * 1000 * aspect, rise * 1000, 1000 * aspect, 1000)

    // ---- luz: do estúdio noturno ao branco de arquitetura ----
    const day = sseg(m, 0.02, 0.12)
    const gateDark = sseg(g, 0.3, 0.72)
    this.bg.copy(this.dark).lerp(this.pale, day)
    const fog = s.fog as THREE.Fog
    fog.color.copy(this.bg)
    fog.near = lerp(lerp(60, 70, day), 90, sseg(q, 0.66, 0.8)); fog.far = lerp(lerp(200, 170, day), 260, sseg(q, 0.66, 0.8))
    const w = 1 - sseg(m, 0.015, 0.09)
    ;(this.wall.material as THREE.MeshStandardMaterial).opacity = w
    this.wall.visible = w > 0.002
    s.environmentIntensity = lerp(lerp(0.3, 0.62, day), 0.35, gateDark)
    this.hemi.intensity = lerp(lerp(0.12, 0.3, day), 0.25, gateDark)
    this.rig.light(lerp(0.22, 1, day))
    const cx = lerp(lerp(0, truckX + MID, lead), GATE_X - 3, gateDark)
    const ky = lerp(LY - 0.4 * day, 4.6, drop)
    const over = sseg(q, 0.7, 0.8) * (1 - gateDark)
    this.key.position.set(cx - 15 - day * 15 * (1 - over) * (1 - gateDark), ky + 14 - day * 3 + over * 11, 17 - day * 5 * (1 - gateDark))
    this.key.target.position.set(cx, ky - 1, 0)
    this.key.intensity = lerp(lerp(3.0, 2.2, day), 0.7, gateDark)
    this.key.color.setHex(0xffe6cf).lerp(WHITE, day)
    this.rim.position.set(cx + 18, ky + 6, -6); this.rim.target.position.set(cx, ky, 0)
    this.rim.intensity = lerp(1.6, 0.5, day)
    this.warm.position.set(14, LY - 9, -2.5); this.warm.target.position.set(-3, LY + 1, -8)
    this.warm.intensity = 420 * (1 - day) * smooth(seg(I, 0.3, 1))
    // sombra real só enquanto existe parede; depois vale a sombra de contato pré-calculada
    const sk = this.wall.visible ? `${I.toFixed(3)}|${h.toFixed(3)}|${m.toFixed(3)}` : 'x'
    if (sk !== this.shadowKey) { this.shadowKey = sk; if (sk !== 'x') this.key.shadow.needsUpdate = true }
    this.key.shadow.intensity = w

    // ---- estrada: de perfil é a faixa escura que sustenta o caminhão; de cima ganha margens e faixas ----
    const half = lerp(6.4, 4.1, narrow)
    const far = lerp(lerp(1.55, half, sseg(q, 0.655, 0.76)), 200, sseg(q, 1.15, 1.5))
    const near = lerp(lerp(120, half, sseg(q, 0.655, 0.76)), 200, sseg(q, 1.15, 1.5))
    this.road.scale.z = near + far
    this.road.position.z = (near - far) / 2
    this.road.visible = this.ground.visible = m > 0.02
    this.ground.material.color.copy(this.bg)
    this.lanes.visible = q > 0.66
    this.lanes.material.color.setHex(ROAD).lerp(LANE, sseg(q, 0.68, 0.78))
    this.words.visible = m > 0.28 && q < 0.78
    this.words.material.opacity = sseg(m, 0.28, 0.36) * (1 - sseg(q, 0.66, 0.74))
    this.rig.shadow.material.opacity = 0.85

    this.gate.open(sseg(g, 0.84, 1) * 0.012)
    this.gate.group.visible = g > 0.04
    this.beyond.visible = g > 0.7
    this.exposure = lerp(1.02, 1, day)
  }
}
const WHITE = new THREE.Color(0xfffaf4)
const LANE = new THREE.Color(0x8d9094)
