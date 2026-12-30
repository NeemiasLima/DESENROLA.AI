import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { model, texture } from '../assets'
import { mats, worldUV } from '../materials'
import { box, boxGeo, container, corrugated, cylGeo, instances, leafMat, logoPlane, makeGate, mat4, merged, shadows, treeParts } from '../parts/kit'
import { Crane, Excavator, Loader, Truck } from '../parts/machines'
import { Interior } from '../parts/interior'
import { Structure } from '../parts/structure'
import { ROOM, slabY, T, Tower } from '../parts/tower'
import { boardStack, toolbox } from '../parts/furniture'
import { Sky } from '../sky'
import { Worker } from '../workers'
import { quality } from '../../lib/quality'
import { clamp, lerp, outCubic, rng, seg, smooth, sseg, track } from '../../lib/math'
import { at, local } from '../../data/journey'
import { fitFov, type Frame, type SceneModule } from '../scene'

const GZ = 42 // plano do portão
const DECK = slabY(7)
const EY = ROOM.y + 1.56

/** Canteiro, torre e interior no mesmo mundo: a câmera percorre tudo sem corte. */
export class Site implements SceneModule {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 1600)
  exposure = 1
  stops = [at('terreno', 0.5), at('fundacao', 0.5), at('estrutura', 0.71), at('equipe', 0.1), at('equipe', 0.6), at('fachada', 0.21), at('fachada', 0.59), at('fachada', 0.71), at('entrega', 0.7), at('aproximacao', 0.6), at('obra', 0.5), at('acabamento', 0.12), at('acabamento', 0.29), at('acabamento', 0.45), at('acabamento', 0.65), at('acabamento', 0.83), at('interior', 0.1), at('interior', 0.57), at('interior', 0.71)]
  sky: Sky
  private tower = new Tower()
  private frame = new Structure()
  private room = new Interior()
  private crane = new Crane()
  private load = new THREE.Group()
  private slings: THREE.Mesh[] = []
  private exc = new Excavator()
  private loader = new Loader()
  private truck = new Truck()
  private gate = makeGate()
  private works = new THREE.Group() // tudo que pertence à obra e sai na entrega
  private finals = new THREE.Group() // paisagismo da entrega
  private trees: THREE.InstancedMesh[] = []
  private treeBase: THREE.Matrix4[] = []
  private uPlaza = { value: 0 }
  private uNight = { value: 0 }
  private lampMat = new THREE.MeshStandardMaterial({ color: 0xdedbd2, emissive: 0xffc98c, emissiveIntensity: 0 })
  private pools = new THREE.MeshBasicMaterial({ color: 0xffb468, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  private deck = new THREE.Group()
  private crew: Worker[] = []
  private ground: Worker[] = []
  private pit = new THREE.Group()
  private stakes = new THREE.Group()
  private hp = new THREE.Vector3()
  private white = new THREE.Color(0xfff4e6)

  constructor(gl: THREE.WebGLRenderer) {
    gl.localClippingEnabled = true
    const s = this.scene
    this.sky = new Sky(s, gl, quality.shadow)
    s.add(this.tower.group, this.frame.group, this.room.group, this.works, this.finals)
    this.buildGround()
    this.buildCity()
    this.buildYard()
    this.buildDeck()

    this.crane.root.position.set(-29.5, 0, 3)
    s.add(this.crane.root)
    const beams = model('structures/steel-beams.glb').clone(true)
    shadows(beams)
    beams.scale.setScalar(1.7)
    beams.position.y = -3.1
    this.load.add(beams)
    for (const [x, z] of [[-1.1, -1.6], [1.1, -1.6], [-1.1, 1.6], [1.1, 1.6]]) { const l = Math.hypot(x, 2.6, z); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, l, 5).translate(0, -l / 2, 0), mats.black()); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(x, -2.6, z).normalize()); this.load.add(c); this.slings.push(c) }
    s.add(this.load)
  }

  private buildGround() {
    const s = this.scene
    // entorno: manchas de vegetação e solo urbano
    const far = new THREE.MeshStandardMaterial({ color: 0x8f9a63, roughness: 1, map: texture('slab_c') })
    worldUV(far, 26)
    const g = new THREE.Mesh(new THREE.CircleGeometry(640, 48).rotateX(-Math.PI / 2), far)
    g.position.y = -0.14
    g.receiveShadow = true
    s.add(g)
    // terreno: solo de obra que vira praça pavimentada na entrega
    const soil = worldUV(new THREE.MeshStandardMaterial({ map: texture('soil_c'), normalMap: texture('soil_n'), roughnessMap: texture('soil_r'), roughness: 1, normalScale: new THREE.Vector2(1.2, 1.2) }), 11)
    soil.color.setRGB(1.45, 1.3, 1.15)
    const prev = soil.onBeforeCompile
    soil.onBeforeCompile = (sh, r) => {
      prev.call(soil, sh, r)
      sh.uniforms.uPlaza = this.uPlaza
      sh.uniforms.tSlab = { value: texture('slab_c') }
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = (modelMatrix * vec4(position,1.)).xyz;')
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uPlaza; uniform sampler2D tSlab; varying vec3 vG; float gPave;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          gPave = smoothstep(uPlaza + .3, uPlaza - .3, length(vG.xz * vec2(.8, 1.)) );
          { vec2 q = vG.xz / vec2(2.4, 1.2); q.x += .5 * mod(floor(q.y), 2.); vec2 f = abs(fract(q) - .5); float j = max(smoothstep(.494,.5,f.x), smoothstep(.488,.5,f.y));
            float tn = fract(sin(dot(floor(q), vec2(12.9,78.2)))*43758.5); vec3 pv = texture2D(tSlab, vG.xz / 7.).rgb * mix(.72, .92, tn) * (1. - j * .5);
            float band = step(.92, fract(vG.x / 12. + .04)); pv = mix(pv, pv * .42, band);
            diffuseColor.rgb = mix(diffuseColor.rgb * mix(1., .8, step(.5, fract(vG.x*.0))), pv, gPave); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .62, gPave);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, gPave * .85));')
    }
    soil.customProgramCacheKey = () => 'soil'
    const t = new THREE.Mesh(new THREE.PlaneGeometry(124, 84).rotateX(-Math.PI / 2), soil)
    t.position.y = -0.02
    t.receiveShadow = true
    s.add(t)
    // avenida
    const asp = worldUV(new THREE.MeshStandardMaterial({ map: texture('asphalt_c'), roughness: 0.93 }), 6)
    const road = new THREE.Mesh(new THREE.PlaneGeometry(900, 15).rotateX(-Math.PI / 2), asp)
    road.position.set(0, -0.06, 56); road.receiveShadow = true
    const walk = merged([boxGeo(900, 0.16, 5, 0, -0.02, 45.9), boxGeo(900, 0.16, 4, 0, -0.02, 65.8)], mats.slab())
    const dash: THREE.Matrix4[] = []
    for (let x = -300; x < 300; x += 8) dash.push(mat4(x, -0.05, 56))
    const lane = instances(new THREE.BoxGeometry(3.6, 0.01, 0.14), mats.white(), dash)
    lane.castShadow = false
    const side = merged([boxGeo(900, 0.01, 0.12, 0, -0.05, 49.4), boxGeo(900, 0.01, 0.12, 0, -0.05, 62.6)], mats.white())
    side.castShadow = false
    s.add(road, walk, lane, side)
  }

  private buildCity() {
    // entorno urbano baixo, com janelas procedurais que acendem à noite
    const r = rng(21)
    const m = new THREE.MeshStandardMaterial({ roughness: 0.85 })
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uNight = this.uNight
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vC; varying vec3 vCn; varying float vId;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 cw = instanceMatrix * vec4(position,1.); vC = vec3(position.x*length(instanceMatrix[0].xyz), cw.y, position.z*length(instanceMatrix[2].xyz)); vCn = normal; vId = float(gl_InstanceID);')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying vec3 vC; varying vec3 vCn; varying float vId; vec3 cLit; float cGl; float hc(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}')
        .replace('#include <map_fragment>', `#include <map_fragment>
          { cLit = vec3(0.); cGl = 0.; if (abs(vCn.y) < .5) { float u = abs(vCn.x) > .5 ? vC.z : vC.x; vec2 q = vec2(u / 2.7, vC.y / 3.1); vec2 f = fract(q); vec2 i = floor(q);
              float w = step(.22, f.x) * step(f.x, .78) * step(.30, f.y) * step(f.y, .80); cGl = w;
              float on = step(.62, hc(vec3(i, vId + vCn.x * 3.))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.055,.07,.085), w);
              cLit = w * on * mix(vec3(1.,.66,.34), vec3(.95,.85,.7), hc(vec3(i.yx, vId))) * uNight; } else diffuseColor.rgb *= .62; }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .12, cGl);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += cLit * .85;')
    }
    const list: THREE.Matrix4[] = []
    const cols: THREE.Color[] = []
    const pal = [0x8d5f48, 0xa6978a, 0xb9b2a5, 0x8b8f92, 0x7c4f3d, 0xc7bfae, 0x6f7376]
    let n = 0
    for (let tries = 0; n < quality.city && tries < 3000; tries++) {
      const front = r() < 0.55
      const x = front ? (r() - 0.5) * 420 : (r() - 0.5) * 460
      const z = front ? 76 + r() * 190 : -(64 + Math.pow(r(), 1.6) * 230)
      if (!front && Math.abs(x) < 60 && z > -70) continue
      const w = 11 + r() * 15, d = 10 + r() * 13
      const h = (front ? 6.2 : 7) + Math.floor(r() * r() * 5) * 3.1
      if (list.some((o) => Math.abs(o.elements[12] - x) < 19 && Math.abs(o.elements[14] - z) < 17)) continue
      if (front && z < 175 && Math.abs(x - 8) < 46) continue // cone livre da câmera frontal
      list.push(mat4(x, h / 2 - 0.1, z, 0, [w, h, d]))
      cols.push(new THREE.Color(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.75 + r() * 0.35))
      n++
    }
    const c = instances(new THREE.BoxGeometry(1, 1, 1), m, list)
    cols.forEach((k, i) => c.setColorAt(i, k))
    this.scene.add(c)

    // árvores: as do entorno sempre presentes, as da praça crescem na entrega
    const mk = (seed: number, mts: THREE.Matrix4[]) => { const p = treeParts(seed); return [instances(p.trunk, new THREE.MeshStandardMaterial({ color: 0x5a4a3b, roughness: 1 }), mts), instances(p.leaf, leafMat(), mts)] }
    const out: THREE.Matrix4[] = []
    for (let i = 0; i < quality.trees * 2; i++) { const f = i % 2; const x = (i - quality.trees) * 5.2 + r() * 2; out.push(mat4(x, 0, f ? 67.4 : -50 - r() * 9, r() * 6, 1.05 + r() * 0.6)) }
    this.scene.add(...mk(5, out.filter((_, i) => i % 3 || quality.tier !== 'low')))
    const plz: THREE.Matrix4[] = []
    for (let i = 0; i < 10; i++) if (Math.abs(i - 4.5) > 1) plz.push(mat4(-40 + i * 8.9, 0.32, 33, r() * 6, 0.95 + r() * 0.25))
    for (let i = 0; i < 5; i++) for (const k of [-1, 1]) plz.push(mat4(k * 34, 0.32, -16 + i * 9.5, r() * 6, 1 + r() * 0.3))
    this.treeBase = plz
    this.trees = mk(11, plz)
    this.finals.add(...this.trees)
    const planters = instances(mergeGeometries([boxGeo(2.6, 0.42, 2.6, 0, -0.1, 0)])!, mats.concrete(), plz)
    this.finals.add(planters)
    this.trees.push(planters)

    // luminárias
    const lp: THREE.Matrix4[] = []
    for (let i = 0; i < 8; i++) lp.push(mat4(-35.5 + i * 10.1, 0, 28.2))
    this.finals.add(instances(mergeGeometries([cylGeo(0.05, 4.2, 0, 2.1, 0, 8), boxGeo(0.09, 0.07, 0.9, 0, 4.2, 0.35)])!, mats.graphite(), lp))
    const head = instances(new THREE.BoxGeometry(0.13, 0.03, 0.55).translate(0, 4.15, 0.5), this.lampMat, lp)
    head.castShadow = false
    const cv = document.createElement('canvas'); cv.width = cv.height = 128
    const q = cv.getContext('2d')!; const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, '#666'); gr.addColorStop(1, '#000'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128)
    this.pools.map = new THREE.CanvasTexture(cv)
    const pool = instances(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2).translate(0, 0.03, 0.6), this.pools, [...lp, mat4(0, 0, 13.5, 0, [2.6, 1, 1.1]), mat4(-15, 0, 13, 0, [1.7, 1, 0.8]), mat4(15, 0, 13, 0, [1.7, 1, 0.8])])
    pool.castShadow = pool.receiveShadow = false
    this.finals.add(head, pool)
    // bancos de concreto
    const bn: THREE.Matrix4[] = []
    for (let i = 0; i < 6; i++) bn.push(mat4(-31 + i * 12.4, 0.24, 24.5))
    this.finals.add(instances(new THREE.BoxGeometry(3.4, 0.46, 0.6), mats.concrete(), bn))
  }

  private buildYard() {
    const w = this.works
    // portão e tapume com marca
    this.gate.group.position.set(0, 0, GZ)
    w.add(this.gate.group)
    const sheet = new THREE.MeshStandardMaterial({ color: 0x34373b, metalness: 0.1, roughness: 0.62, side: THREE.DoubleSide })
    const run = (L: number, x: number, z: number, ry: number, h = 2.6) => { const f = new THREE.Mesh(corrugated(L, h, 0.36, 0.06), sheet); f.position.set(x, 0, z); f.rotation.y = ry; f.castShadow = f.receiveShadow = true; w.add(f) }
    run(51, -35.5, GZ, 0); run(51, 35.5, GZ, 0); run(83, -61, 0, Math.PI / 2); run(83, 61, 0, -Math.PI / 2); run(122, 0, -41.5, Math.PI)
    for (const x of [-22, -40, 22, 40]) { const l = logoPlane(6.4); l.position.set(x, 1.35, GZ + 0.1); w.add(l) }
    w.add(merged([boxGeo(51, 0.12, 0.08, -35.5, 2.6, GZ), boxGeo(51, 0.12, 0.08, 35.5, 2.6, GZ)], mats.orange()))
    // escritórios de canteiro
    ;[[-47, 0, -8, 0.5 * Math.PI, 0], [-47, 2.62, -8, 0.5 * Math.PI, 1], [-47, 0, 0.5, 0.5 * Math.PI, 1], [47, 0, -14, -0.5 * Math.PI, 0]].forEach(([x, y, z, ry, k]) => { const c = container(k ? mats.orangeDark() : new THREE.MeshStandardMaterial({ color: 0xd9d8d2, roughness: 0.6, metalness: 0.2 })); c.position.set(x, y, z); c.rotation.y = ry; w.add(c) })
    // estoque: perfis de aço, pilares pré-moldados, pranchas
    for (const [x, z, ry] of [[33, 20, 0.1], [33, 25.5, 0.12], [37.5, 20.6, 0.1]]) { const b = shadows(model('structures/steel-beams.glb').clone(true)); b.scale.setScalar(2); b.position.set(x, 0, z); b.rotation.y = ry; w.add(b) }
    for (let i = 0; i < 5; i++) { const b = shadows(model('structures/precast-column.glb').clone(true)); b.rotation.set(0, 0, Math.PI / 2); b.position.set(38.5, 0.42, 6 - i * 1.15); w.add(b) }
    w.add(merged([32.6, 37].map((x) => boxGeo(0.25, 0.2, 6, x, 0.1, 3.8)), mats.timber()))
    // cavaletes de barreira
    const bar: THREE.Matrix4[] = []
    for (let i = 0; i < 7; i++) bar.push(mat4(-9.5 - i * 2.3, 0, 27.5 + Math.sin(i) * 0.3, 0.05 * i))
    w.add(instances(mergeGeometries([boxGeo(1.9, 0.2, 0.05, 0, 0.92, 0), boxGeo(1.9, 0.2, 0.05, 0, 0.55, 0), boxGeo(0.06, 1.05, 0.06, -0.8, 0.52, 0), boxGeo(0.06, 1.05, 0.06, 0.8, 0.52, 0)])!, mats.orange(), bar))
    // montes de terra
    const mound = (x: number, z: number, r: number, h: number, sd: number) => {
      const g = new THREE.CircleGeometry(r, 40, 0, 6.2832).rotateX(-Math.PI / 2)
      const geo = new THREE.PlaneGeometry(r * 2, r * 2, 34, 34).rotateX(-Math.PI / 2)
      const p = geo.attributes.position
      for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i); const d = Math.hypot(X, Z) / r; const n = Math.sin(X * 1.7 + sd) * Math.cos(Z * 1.3 + sd) * 0.13 + Math.sin(X * 4.1 + Z * 3.3 + sd) * 0.05; p.setY(i, Math.max(-0.1, h * (1 - d) * (1 + n) - 0.04)) }
      g.dispose(); geo.computeVertexNormals()
      const m = new THREE.Mesh(geo, worldUV(new THREE.MeshStandardMaterial({ map: texture('soil_c'), normalMap: texture('soil_n'), roughness: 1, color: 0xd9c4ae }), 5))
      m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true
      this.pit.add(m)
    }
    mound(-20, 30, 6.5, 2.7, 1); mound(20, 31, 5, 1.8, 4); mound(26, -26, 8, 3.2, 7)
    w.add(this.pit)
    // locação da obra: estacas e linhas
    const st: THREE.Matrix4[] = []
    for (let i = 0; i <= 8; i++) for (const z of [-13, 13]) st.push(mat4(-24 + i * 6, 0.45, z))
    for (let i = 1; i < 4; i++) for (const x of [-24, 24]) st.push(mat4(x, 0.45, -13 + i * 6.5))
    this.stakes.add(instances(new THREE.BoxGeometry(0.06, 1, 0.06), mats.timber(), st))
    this.stakes.add(merged([boxGeo(48, 0.02, 0.02, 0, 0.82, 13), boxGeo(48, 0.02, 0.02, 0, 0.82, -13), boxGeo(0.02, 0.02, 26, 24, 0.82, 0), boxGeo(0.02, 0.02, 26, -24, 0.82, 0), ...[-12, 0, 12].map((x) => boxGeo(0.02, 0.02, 26, x, 0.82, 0)), boxGeo(48, 0.02, 0.02, 0, 0.82, 0)], mats.orange()))
    w.add(this.stakes)
    w.add(this.exc.root, this.loader.root, this.truck.root)
    for (const [who, ph] of [['engineer', 0], ['operator', 1.3], ['foreman', 2.1], ['operator', 4]] as const) { const k = new Worker(who, ph); this.ground.push(k); w.add(k.root) }
  }

  private buildDeck() {
    const d = this.deck
    d.position.y = DECK
    for (const [who, ph] of [['engineer', 0], ['operator', 0], ['foreman', 1], ['operator', 3], ['engineer', 5]] as const) { const k = new Worker(who, ph); this.crew.push(k); d.add(k.root) }
    // frente de trabalho sobre a laje
    const panel = new THREE.Group()
    panel.add(box(2.5, 1.35, 0.04, mats.ply(), 0, 0.72, 0), merged([-1.1, -0.55, 0, 0.55, 1.1].map((x) => boxGeo(0.07, 1.35, 0.1, x, 0.72, -0.07)).concat([boxGeo(2.5, 0.1, 0.07, 0, 0.35, -0.13), boxGeo(2.5, 0.1, 0.07, 0, 1.1, -0.13)]), mats.timber()))
    panel.position.set(1.0, 0, 4.85); panel.rotation.y = Math.PI - 0.76
    const st = boardStack(14); st.position.set(-7.6, 0, 3.4); st.rotation.y = 0.2
    const tb = toolbox(); tb.position.set(2.1, 0, 5.9); tb.rotation.y = 0.5
    const reb = merged([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => cylGeo(0.016, 7, 0, 0.03 + (i % 3) * 0.03, -0.12 + i * 0.035, 6, 'x')), mats.rebar()); reb.position.set(-5.2, 0, 6.2); reb.rotation.y = 0.05
    const ib = shadows(model('structures/steel-beams.glb').clone(true)); ib.position.set(-11.5, 0, 2.6); ib.rotation.y = 1.45; ib.scale.setScalar(1.25)
    // armadura do próximo pilar em montagem
    const cage = merged([[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z]) => cylGeo(0.02, 2.9, x, 1.45, z, 6)).concat(Array.from({ length: 12 }, (_, i) => [boxGeo(0.44, 0.015, 0.015, 0, 0.2 + i * 0.22, 0.2), boxGeo(0.44, 0.015, 0.015, 0, 0.2 + i * 0.22, -0.2), boxGeo(0.015, 0.015, 0.44, 0.2, 0.2 + i * 0.22, 0), boxGeo(0.015, 0.015, 0.44, -0.2, 0.2 + i * 0.22, 0)]).flat()), mats.rebar())
    cage.position.set(5.93, 0, 0)
    d.add(panel, st, tb, reb, ib, cage)
    this.scene.add(d)
  }

  update({ p, time, aspect }: Frame) {
    const finale = p >= 2
    const fin = finale ? p - 2 : 0
    const P = finale ? at('entrega', 1) : p
    const L = (c: Parameters<typeof local>[1]) => local(P, c)
    const te = L('terreno'), fu = L('fundacao'), es = L('estrutura'), eq = L('equipe'), fa = L('fachada'), ap = L('aproximacao'), ac = L('acabamento'), it = L('interior')

    // ---- obra ----
    const HOLD = 9 / 16
    const sp = es < 1 ? es * HOLD : lerp(HOLD, 1, seg(fa, 0, 0.4))
    const rise = fa <= 0.1 ? 0 : seg(fa, 0.1, 0.93) * 88
    const closing = seg(fa, 0.42, 0.5)
    const inside = !finale && ap > 0.55
    this.frame.update(clamp(fu * 1.02), sp, closing)
    this.frame.group.visible = !(fa >= 1)
    const night = clamp(track(P, [[at('fachada', 0.5), 0], [at('entrega', 0.75), 1], [at('acabamento', 0.12), 1], [at('acabamento', 0.3), 0], [at('acabamento', 0.86), 0], [at('interior', 0.45), 1], [1, 1]])[0])
    this.tower.update(rise, finale ? 1 : night, fa > 0.55)
    this.uNight.value = finale ? 1 : night
    this.room.group.visible = fa > 0.55
    if (this.room.group.visible) {
      if (finale) this.room.update(1, 1, 0, 1, time)
      else this.room.update(clamp(ac), clamp(it * 1.12), sseg(ap, 0.4, 0.72) * (1 - sseg(ac, 0.05, 0.2)), night, time)
    }
    this.room.lights.forEach((l) => { if (!this.room.group.visible) l.intensity = 0 })

    // ---- canteiro ----
    const early = fa < 0.12
    this.works.visible = early
    this.finals.visible = !early
    this.uPlaza.value = early ? -5 : outCubic(seg(fa, 0.12, 0.7)) * 90
    if (!early) {
      const g = finale ? 1 : seg(fa, 0.3, 0.98)
      const m = new THREE.Matrix4()
      this.trees.forEach((t) => { this.treeBase.forEach((b, i) => { const k = Math.max(0.001, outCubic(seg(g, (i / this.treeBase.length) * 0.6, (i / this.treeBase.length) * 0.6 + 0.4))); t.setMatrixAt(i, m.copy(b).scale(this.hp.set(k, k, k))) }); t.instanceMatrix.needsUpdate = true })
    }
    this.lampMat.emissiveIntensity = night * 5
    this.pools.opacity = night * 0.5
    this.gate.open(sseg(te, 0.005, 0.26))
    this.gate.group.visible = te < 0.6 || fu > 0
    this.stakes.visible = fu < 0.25
    this.pit.children.forEach((c) => { c.scale.y = 1 })
    if (early) this.animateYard(time, te, fu, es)

    // ---- guindaste ----
    const cr = this.crane
    cr.root.visible = fa < 0.47
    if (cr.root.visible) {
      const build = sp * 16
      const climb = clamp((build - 6.2) * 4.1, 0, 37)
      const top = sp < 0.13 ? 3 : 10 + (build - 2) * 3.7
      const swing = es > 0 || eq > 0 ? build * 1.9 : time * 0.06 + te * 0.5
      const slew = Math.PI / 2 + Math.sin(swing) * 0.55 - (es <= 0 ? 0.25 : 0)
      const hook = eq > 0 && fa < 0.05 ? DECK + 8.5 + Math.sin(time * 0.25) * 0.8 : Math.min(39 + climb - 9, top + 7 + (1 + Math.sin(swing * 2.1)) * 3)
      cr.pose(climb, eq > 0 && fa < 0.02 ? Math.PI / 2 + 0.28 + Math.sin(time * 0.12) * 0.05 : slew, 24 + Math.sin(swing * 0.7) * 7, hook)
      cr.hookPoint(this.hp)
      this.load.position.copy(this.hp)
      this.load.rotation.set(Math.sin(time * 0.9) * 0.015, slew + 0.6 + Math.sin(time * 0.3) * 0.08, Math.cos(time * 0.7) * 0.015)
      this.load.visible = true
    } else this.load.visible = false

    // ---- equipe na laje ----
    this.deck.visible = es > 0.985 && fa < 0.06
    if (this.deck.visible) this.animateDeck(time)

    // ---- céu, luz, sombras ----
    const hour = finale ? lerp(3.05, 3.7, sseg(fin, 0, 1)) : track(P, [
      [at('terreno', 0), 0.02], [at('terreno', 1), 0.3], [at('fundacao', 1), 0.85], [at('estrutura', 0.8), 1.45], [at('equipe', 0.1), 1.92], [at('equipe', 1), 2.0],
      [at('fachada', 0.35), 1.55], [at('fachada', 0.9), 2.1], [at('entrega', 0.7), 3.0], [at('aproximacao', 1), 3.12], [at('acabamento', 0.08), 3.12],
      [at('acabamento', 0.3), 1.5], [at('acabamento', 0.6), 1.2], [at('acabamento', 0.9), 1.9], [at('interior', 0.6), 3.0], [1, 3.08],
    ])[0]

    // ---- câmera ----
    const c = finale
      ? track(fin, [[0, -6, 29, 34, -3, 30, 0, 34], [0.5, 16, 17, 94, -8, 30, 0, 37], [1, 34, 20, 160, -13, 27, 0, 32]])
      : track(P, [
        [at('terreno', 0), 0, 4.2, GZ + 9.5, 0, 4.2, GZ, 28],
        [at('terreno', 0.12), 0, 4.2, GZ + 8, 0, 4.2, GZ, 28],
        [at('terreno', 0.42), 3.5, 4.4, 35.5, -5.2, 4.2, 0, 34],
        [at('terreno', 0.95), 27, 12.5, 41, -3, 5.5, -2, 34],
        [at('fundacao', 0.35), 29, 11, 34, -1, 1.2, 0, 33],
        [at('fundacao', 0.95), 13, 5.4, 25.5, -6, 1.8, 0, 36],
        [at('estrutura', 0.3), 26, 7, 47, -4, 11, 0, 38],
        [at('estrutura', 0.78), 43, 24, 66, -5, 25, 0, 34],
        [at('equipe', 0.02), 17, DECK + 5.4, 23, -1, DECK + 1, 2, 32],
        [at('equipe', 0.36), 6.4, DECK + 1.85, 10.4, -1.2, DECK + 1.15, 4.2, 33],
        [at('equipe', 0.9), 3.3, DECK + 1.55, 9.7, -1.9, DECK + 1.2, 4.0, 34],
        [at('fachada', 0.14), -12, DECK + 9, 52, 3, 24, 0, 38],
        [at('fachada', 0.45), -23, 33, 35, 8, 34.5, 6, 42],
        [at('fachada', 0.95), 24, 12, 98, 0, 33, 0, 39],
        [at('entrega', 0.55), 36, 6.5, 104, -1, 34, 0, 39],
        [at('entrega', 1), 24, 15, 92, -1, 33, 0, 38],
        [at('aproximacao', 0.34), -4, 28, 44, -6.6, 29.6, 5, 32],
        [at('aproximacao', 0.66), -8.15, EY + 0.02, 16.5, -8.15, EY - 0.12, 2, 38],
        [at('aproximacao', 0.86), -8.15, EY, 8.3, -7.5, EY - 0.15, 0, 47],
        [at('aproximacao', 1), -8.4, EY, 5.3, -0.4, EY - 0.3, 2.4, 52],
        [at('obra', 0.3), -9.3, EY, 5.15, 4, EY - 0.42, 3.5, 54],
        [at('obra', 1), -8.9, EY, 5.2, 5, EY - 0.42, 3.7, 54],
        [at('acabamento', 1), -8.3, EY + 0.02, 5.3, 6, EY - 0.42, 3.9, 53],
        [at('interior', 0.7), -7.4, EY, 5.35, 6, EY - 0.42, 4.0, 52],
        [1, -6.4, EY, 5.3, 6, EY - 0.4, 4.1, 50],
      ])
    const cam = this.camera
    const life = inside ? 0.35 : 1
    cam.position.set(c[0] + Math.sin(time * 0.21) * 0.05 * life, c[1] + Math.sin(time * 0.17) * 0.04 * life, c[2])
    cam.lookAt(c[3], c[4], c[5])
    cam.aspect = aspect
    const keep = finale ? 0.75 : track(P, [[at('terreno', 0), 0.09], [at('terreno', 0.45), 0.35], [at('estrutura', 0.8), 0.55], [at('equipe', 0.3), 0.28], [at('entrega', 0.5), 0.75], [at('aproximacao', 0.7), 0.1], [at('obra', 0.3), 0.2], [1, 0.2]])[0]
    cam.fov = Math.min(78, fitFov(c[6], aspect, 16 / 9, keep))

    // sombras concentradas onde a câmera olha
    const close = !finale && eq > 0 && fa < 0.03
    const ext = inside ? 17 : close ? 17 : es > 0.2 || fa > 0 ? 66 : 48
    const tg = inside ? this.hp.set(1.5, ROOM.y, 4.5) : close ? this.hp.set(0, DECK, 1) : this.hp.set(-2, es > 0.2 || fa > 0 ? 26 : 4, 4)
    this.sky.set(hour, tg.clone(), ext, time)
    this.exposure = this.sky.exposure * (inside ? lerp(1.0, 1.12, night) : 1)
    if (inside) { this.scene.environmentIntensity = lerp(0.75, 0.3, night); this.sky.hemi.intensity = lerp(1.35, 0.32, night); this.sky.hemi.color.lerp(this.white, 0.65); this.sky.hemi.groundColor.lerp(this.white, 0.35) }
    const fog = this.scene.fog as THREE.Fog
    fog.near = 70; fog.far = lerp(620, 760, clamp(hour / 3))
  }

  private animateYard(time: number, te: number, fu: number, es: number) {
    const dig = fu < 0.3 && es <= 0
    const c = (time * 0.13) % 1
    // ciclo real de escavação: desce, puxa, sobe, gira, despeja, retorna
    const k = dig ? track(c, [[0, 0, 0.02, -0.3, -0.3], [0.18, 0, 0.26, -0.35, -0.2], [0.36, 0, 0.24, 0.32, 0.55], [0.5, 0, -0.16, 0.3, 0.7], [0.68, 1.25, -0.2, 0.05, 0.6], [0.78, 1.25, -0.2, -0.35, -0.55], [1, 0, 0.02, -0.3, -0.3]]) : [0.4, -0.1, 0.2, 0.3]
    this.exc.root.position.set(-11.5, 0, 17.5)
    this.exc.root.rotation.y = fu > 0.3 ? 2.5 : 2.15
    this.exc.pose(k[0], k[1], k[2], k[3])
    const mv = seg(te, 0.2, 1) * 13 + Math.sin(time * 0.22) * 2.2
    this.loader.root.position.set(27 - mv * 0.4, 0, 19.5 - mv * 0.12 + sseg(fu, 0.2, 0.6) * 4)
    this.loader.root.rotation.y = -Math.PI / 2 - 0.3
    this.loader.pose(0.22 + 0.15 * Math.sin(time * 0.3), -0.25, mv * 0.58, Math.sin(time * 0.22) * 0.12)
    const tr = smooth(seg(fu, 0.1, 0.55))
    this.truck.root.position.set(-24.5 + tr * -6, 0, 22 - tr * 34)
    this.truck.root.rotation.y = Math.PI * 0.96
    this.truck.pose(0, -tr * 34)
    const [a, b, d, e] = this.ground
    if (fu < 0.2) {
      a.play('inspect'); a.at(5.2, 0, 22.5, 0.35); a.set(time)
      b.play('direct'); b.at(-3.4, 0, 21.4, -1.9); b.set(time)
      d.walkAlong(new THREE.Vector3(9, 0, 17), new THREE.Vector3(-1.5, 0, 14.6), time * 1.48)
      e.play('kneel'); e.at(1.2, 0, 12.4, Math.PI); e.set(time)
    } else {
      const y = es > 0 ? 0 : 0
      a.play('inspect'); a.at(9.6, y, 16.6, 2.9); a.set(time)
      b.walkAlong(new THREE.Vector3(5, 0, 14.6), new THREE.Vector3(-9, 0, 14.2), time * 1.48)
      const on = fu > 0.8 || es > 0
      d.play('survey'); d.at(6.6, 0, 15.2, Math.PI + 0.3); d.set(time)
      e.play('kneel'); e.at(3.2, on ? 0.84 : 0, on ? 10.2 : 13.1, 2.6); e.set(time)
      e.root.visible = es < 0.05
    }
  }

  private animateDeck(time: number) {
    const [a, b, c, d, e] = this.crew
    a.play('inspect'); a.at(-1.15, 0, 5.9, 0.75); a.set(time)
    b.play('hammer'); b.at(1.62, 0, 4.2, -0.76); b.set(time)
    c.play('direct'); c.at(-3.3, 0, 3.9, 0.95); c.set(time)
    d.play('kneel'); d.at(-5.0, 0, 5.4, 0.4); d.set(time)
    e.walkAlong(new THREE.Vector3(-13, 0, 5.2), new THREE.Vector3(-9, 0, -6), time * 1.48)
  }
}
void T
