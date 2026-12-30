import * as THREE from 'three'
import { model, texture } from '../assets'
import { boxGeo, glyphGeo, merged } from './kit'
import { GLYPHS, LOGO_W } from '../../data/logo'
import { mats } from '../materials'

/** eixos (x, bitola) do conjunto; x = 0 é o para-choque dianteiro e o caminhão aponta para +x */
const AXLES = [['wheel_front', [-1.42], 1.045], ['wheel_drive', [-5.05], 1.075], ['wheel_trailer', [-10.95, -12.26, -13.57], 1.02]] as const
const R = 0.505
/** centro do contêiner em relação ao para-choque, piso do contêiner e dimensões (40' HC) */
export const BOX = { x: -9.116, y: 1.155, L: 12.192, H: 2.896, W: 2.438 }
export const MID = -7.6

/** Cavalo mecânico + carreta porta-contêiner: 10 rodas em 3 chamadas de desenho e sombra de contato pré-calculada. */
export class Rig {
  root = new THREE.Group()
  cargo = new THREE.Group()
  shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  private wheels: { m: THREE.InstancedMesh; base: THREE.Matrix4[] }[] = []
  private spin = new THREE.Matrix4()
  private tmp = new THREE.Matrix4()
  private last = NaN

  private glossy: { m: THREE.MeshStandardMaterial; k: number }[] = []

  constructor(gl: THREE.WebGLRenderer) {
    const env = studio(gl)
    const use = (m: THREE.MeshStandardMaterial, k: number) => { m.envMap = env; this.glossy.push({ m, k }) }
    const src = model('vehicles/semi.glb')
    const get = (n: string) => src.getObjectByName(n) as THREE.Mesh
    for (const n of ['tractor', 'tractor_glass', 'tractor_light', 'trailer', 'trailer_light', 'container']) {
      const s = get(n)
      const m = s.clone()
      const mat = m.material as THREE.MeshStandardMaterial
      use(mat, n === 'container' ? 0.8 : n.endsWith('glass') ? 1.3 : 2.3)
      if (n.endsWith('glass')) { mat.depthWrite = false; m.renderOrder = 2 }
      if (n === 'container') { m.position.x -= BOX.x; m.position.y -= BOX.y; this.cargo.add(m) } else this.root.add(m)
    }
    for (const [name, xs, half] of AXLES) {
      const g = get(name)
      g.updateMatrix()
      use(g.material as THREE.MeshStandardMaterial, 1.9)
      const im = new THREE.InstancedMesh(g.geometry, g.material, xs.length * 2)
      im.frustumCulled = false
      const base: THREE.Matrix4[] = []
      for (const x of xs) for (const s of [-1, 1]) base.push(new THREE.Matrix4().makeTranslation(x, R, s * half))
      im.userData.local = g.matrix.clone()
      this.wheels.push({ m: im, base })
      this.root.add(im)
    }
    const t = texture('truck_shadow')
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(22, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, toneMapped: false, fog: false }))
    this.shadow.material.onBeforeCompile = (s) => {
      s.uniforms.tS = { value: t }
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = uv;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tS; varying vec2 vS;').replace('#include <map_fragment>', 'diffuseColor.a *= clamp((.965 - texture2D(tS, vS).r) * 1.04, 0., 1.);')
    }
    this.shadow.position.set(MID, 0.012, 0)
    this.shadow.renderOrder = 1
    this.root.add(this.shadow)
    this.roll(0)
  }

  /** marca pintada nos dois lados do contêiner (no prólogo ela chega pelo letreiro) */
  paint(width = 7.5) {
    const h = (width / LOGO_W) * 100
    const ink: THREE.BufferGeometry[] = []
    const hot: THREE.BufferGeometry[] = []
    for (const side of [1, -1]) for (const g of GLYPHS) g.solids.forEach((o, i) => {
      const k = glyphGeo(g, i, h, 0.02).translate((g.x + g.w / 2 - LOGO_W / 2) * (width / LOGO_W), BOX.H / 2 + 0.03, BOX.W / 2 + 0.004)
      if (side < 0) k.rotateY(Math.PI)
      ;(o.accent ? hot : ink).push(k)
    })
    this.cargo.add(merged(ink, new THREE.MeshStandardMaterial({ color: 0x08090a, roughness: 0.9 })), merged(hot, new THREE.MeshStandardMaterial({ color: 0xc22c00, roughness: 1 })))
    this.cargo.position.set(BOX.x, BOX.y, 0)
    this.root.add(this.cargo)
  }
  /** faróis e guias de luz com brilho próprio, sem afetar as outras cenas */
  lamps() {
    const m = this.root.getObjectByName('tractor_light') as THREE.Mesh
    const mat = (m.material = (m.material as THREE.MeshStandardMaterial).clone())
    return (k: number) => { mat.emissiveIntensity = k }
  }

  /** claridade do estúdio refletida na lataria (0 noite → 1 dia) */
  light(k: number) { for (const { m, k: b } of this.glossy) m.envMapIntensity = b * k }

  /** giro das rodas a partir da distância percorrida (m) */
  roll(dist: number) {
    if (dist === this.last) return
    this.last = dist
    for (const { m, base } of this.wheels) {
      base.forEach((b, i) => {
        // lado oposto: mesma roda girada 180° em y, com rotação invertida
        const side = i % 2
        this.spin.makeRotationZ((side ? 1 : -1) * (dist / R) + (i >> 1) * 0.7)
        this.tmp.copy(b)
        if (side) this.tmp.multiply(FLIP)
        m.setMatrixAt(i, this.tmp.multiply(this.spin).multiply(m.userData.local as THREE.Matrix4))
      })
      m.instanceMatrix.needsUpdate = true
    }
  }
}
const FLIP = new THREE.Matrix4().makeRotationY(Math.PI)

/** Estúdio de fotografia automotiva: ciclorama claro, piso escuro e duas caixas de luz longas. */
let studioTex: THREE.Texture | null = null
function studio(gl: THREE.WebGLRenderer) {
  if (studioTex) return studioTex
  const sc = new THREE.Scene()
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; void main(){ vec3 v = normalize(d);
      float c = mix(.10, .80, smoothstep(-.07, .10, v.y)); c = mix(c, .62, smoothstep(.25, .9, v.y));
      float a = atan(v.x, v.z);
      c += 3.2 * smoothstep(.30, .46, v.y) * smoothstep(.72, .56, v.y) * smoothstep(1.6, 1.0, abs(a + .35));
      c += 1.6 * smoothstep(.76, .90, v.y);
      c *= mix(1., .55, smoothstep(2.0, 3.0, abs(a)));
      gl_FragColor = vec4(vec3(c) * vec3(1., .995, .985), 1.); }`,
  })))
  const pm = new THREE.PMREMGenerator(gl)
  const tm = gl.toneMapping
  gl.toneMapping = THREE.NoToneMapping
  const t = pm.fromScene(sc, 0, 0.1, 50, { size: 256 }).texture
  gl.toneMapping = tm
  pm.dispose()
  return (studioTex = t)
}

/** Espalhador (spreader) que prende o contêiner pelos quatro cantos; origem no topo do contêiner. */
export function spreader() {
  const g = new THREE.Group()
  const L = BOX.L, z = BOX.W / 2 - 0.12
  g.add(merged([boxGeo(L - 0.1, 0.24, 0.16, 0, 0.26, 0.42), boxGeo(L - 0.1, 0.24, 0.16, 0, 0.26, -0.42), boxGeo(0.22, 0.24, BOX.W, L / 2 - 0.12, 0.26, 0), boxGeo(0.22, 0.24, BOX.W, -L / 2 + 0.12, 0.26, 0), boxGeo(1.5, 0.34, 1.1, 0, 0.36, 0)], mats.orange()))
  g.add(merged([-1, 1].flatMap((i) => [-1, 1].map((k) => boxGeo(0.2, 0.3, 0.2, i * (L / 2 - 0.12), 0.08, k * z))).concat([-1, 1].map((i) => boxGeo(0.12, 0.14, 0.9, i * 0.9, 0.52, 0))), mats.graphite()))
  return g
}
