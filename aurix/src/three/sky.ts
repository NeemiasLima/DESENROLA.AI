import * as THREE from 'three'
import { lerp, clamp, rng } from '../lib/math'
import { quality } from '../lib/quality'

/** Horas do dia da narrativa: 0 amanhecer · 1 dia · 2 fim de tarde · 3 hora azul · 4 noite */
interface Hour { zen: number; hor: number; glow: number; sun: number; sunI: number; el: number; az: number; hemi: number; sky: number; gnd: number; cloud: number; cloudA: number; env: number; exp: number }
const H: Hour[] = [
  { zen: 0x4f86bd, hor: 0xffcf9e, glow: 0xffa45c, sun: 0xffc890, sunI: 3.9, el: 15, az: 62, hemi: 0.85, sky: 0xb9d2ec, gnd: 0x8a7358, cloud: 0xffe6cf, cloudA: 0.6, env: 0.95, exp: 1.12 },
  { zen: 0x1f6fc4, hor: 0xcfe6f5, glow: 0xfff6e2, sun: 0xfff3e0, sunI: 4.6, el: 40, az: 40, hemi: 0.75, sky: 0xc4dcf5, gnd: 0x8b7c69, cloud: 0xffffff, cloudA: 0.75, env: 0.9, exp: 0.95 },
  { zen: 0x3f7cc0, hor: 0xffc583, glow: 0xff9440, sun: 0xffad62, sunI: 5.0, el: 20, az: 50, hemi: 0.7, sky: 0xa9c4e6, gnd: 0x8a694c, cloud: 0xffdcb4, cloudA: 0.7, env: 0.9, exp: 1.02 },
  { zen: 0x123a78, hor: 0x86a3c8, glow: 0xff8f52, sun: 0x9db8e8, sunI: 0.7, el: 24, az: 30, hemi: 0.5, sky: 0x7598d2, gnd: 0x33313a, cloud: 0x6d80aa, cloudA: 0.5, env: 0.95, exp: 1.2 },
  { zen: 0x07122a, hor: 0x263a5e, glow: 0x7a5a58, sun: 0x8aa6dc, sunI: 0.5, el: 38, az: 24, hemi: 0.35, sky: 0x4a66a0, gnd: 0x1a1a22, cloud: 0x22304c, cloudA: 0.45, env: 0.9, exp: 1.25 },
]
const ca = new THREE.Color()
const cb = new THREE.Color()

let noiseTex: THREE.DataTexture | null = null
/** Ruído fractal periódico pré-calculado: as nuvens custam 3 leituras de textura em vez de 15 oitavas por pixel. */
function noise() {
  if (noiseTex) return noiseTex
  const N = 512
  const acc = new Float32Array(N * N)
  const r = rng(77)
  for (let o = 0, cells = 16, a = 0.5; o < 5; o++, cells *= 2, a *= 0.5) {
    const g = Float32Array.from({ length: cells * cells }, r)
    for (let y = 0; y < N; y++) {
      const v = (y / N) * cells, j = Math.floor(v), fy = v - j, ty = fy * fy * (3 - 2 * fy), r0 = j * cells, r1 = ((j + 1) % cells) * cells
      for (let x = 0; x < N; x++) {
        const u = (x / N) * cells, i = Math.floor(u), fx = u - i, tx = fx * fx * (3 - 2 * fx), k = (i + 1) % cells
        acc[y * N + x] += a * ((g[r0 + i] * (1 - tx) + g[r0 + k] * tx) * (1 - ty) + (g[r1 + i] * (1 - tx) + g[r1 + k] * tx) * ty)
      }
    }
  }
  const d = new Uint8Array(N * N * 4)
  for (let i = 0; i < N * N; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = acc[i] * 255; d[i * 4 + 3] = 255 }
  const t = new THREE.DataTexture(d, N, N)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return (noiseTex = t)
}

const STEP = 4 // luzes ambientes por hora da narrativa
export class Sky {
  dome: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>
  hills: THREE.Group
  sun: THREE.DirectionalLight
  hemi: THREE.HemisphereLight
  exposure = 1
  haze = new THREE.Color()
  private envScene = new THREE.Scene()
  private envDome: THREE.Mesh
  private envs = new Map<number, THREE.Texture>()
  private hillMats: THREE.ShaderMaterial[] = []
  private last = -1
  private lastExt = 0

  constructor(private scene: THREE.Scene, private gl: THREE.WebGLRenderer, shadow: number) {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { zen: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, cloud: { value: new THREE.Color() }, cloudA: { value: 0.5 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, stars: { value: 0 }, tN: { value: noise() }, drift: { value: 0 } },
      vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * .99999; }',
      fragmentShader: /* glsl */ `
        uniform vec3 zen, hor, glow, cloud, sunDir; uniform float cloudA, stars, drift; varying vec3 d;
        uniform sampler2D tN; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){
          vec3 v = normalize(d); float y = max(v.y, 0.);
          vec3 c = mix(hor, zen, pow(smoothstep(0., .62, y), .62));
          float s = max(dot(v, normalize(sunDir)), 0.);
          float low = exp(-y * 5.);
          c = mix(c, glow, clamp(pow(s, 5.) * .55 * low + pow(s, 60.) * .35, 0., 1.));
          if (v.y > 0.01) {
            vec2 q = v.xz / (v.y + .16) * 1.25 + vec2(drift, drift * .3);
            float f = texture2D(tN, (q + texture2D(tN, q * .11875).r * .55) * .0625).r;
            float m = smoothstep(.48, .82, f) * smoothstep(.02, .22, v.y);
            float shade = smoothstep(.45, .95, texture2D(tN, q * .08125 + .4375).r);
            c = mix(c, mix(cloud, mix(zen, hor, .7), shade * .42), m * cloudA);
            float st = step(.9985, h2(floor(v.xz / (v.y + .3) * 260.))) * smoothstep(.15, .5, v.y);
            c += st * stars * .7 * (1. - m);
          }
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), mat)
    this.dome.renderOrder = -10
    this.dome.frustumCulled = false
    scene.add(this.dome)
    this.envDome = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), mat)
    this.envScene.add(this.envDome)
    const g = new THREE.Mesh(new THREE.CircleGeometry(49, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial())
    g.name = 'g'
    this.envScene.add(g)

    this.hills = new THREE.Group()
    ;[[620, 92, 0.72, 3.1], [500, 52, 0.5, 9.7], [400, 24, 0.3, 17.3]].forEach(([r, h, haze, sd]) => this.hills.add(this.ridge(r, h, haze, sd)))
    scene.add(this.hills)

    this.sun = new THREE.DirectionalLight(0xffffff, 3)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(shadow, shadow)
    this.sun.shadow.bias = -0.00025
    this.sun.shadow.normalBias = 0.045
    this.sun.shadow.radius = 3
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x555555, 0.5)
    scene.add(this.sun, this.sun.target, this.hemi)
    scene.fog = new THREE.Fog(0xffffff, 120, 900)
  }

  /** Serra ao fundo: silhueta em camadas, como a Mantiqueira vista do vale. */
  private ridge(r: number, h: number, haze: number, seed: number) {
    const n = 360
    const pos: number[] = []
    const idx: number[] = []
    const f = (a: number) => {
      let v = 0
      for (let o = 1, k = 1; o < 7; o++, k *= 2) v += Math.abs(Math.sin(a * k * 1.5 + seed * o * 1.7) * Math.cos(a * k * 0.8 + seed * 2.3 * o)) / Math.pow(k, 0.95)
      return v / 1.9
    }
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      const e = Math.min(1, Math.min(i, n - i) / 24)
      const y = h * (0.35 + 0.65 * (f(a) * e + f(0) * (1 - e)))
      pos.push(Math.cos(a) * r, -6, Math.sin(a) * r, Math.cos(a) * r, y, Math.sin(a) * r)
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    const m = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, h: { value: h }, haze: { value: haze } },
      vertexShader: 'varying float y; void main(){ y = position.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform vec3 a,b; uniform float h,haze; varying float y; void main(){ gl_FragColor=vec4(mix(a,b,clamp(haze+.35*(1.-y/h),0.,1.)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    })
    this.hillMats.push(m)
    return new THREE.Mesh(g, m)
  }

  /** Define hora do dia e concentra o mapa de sombras na área enquadrada. */
  set(t: number, target: THREE.Vector3, extent: number, time: number) {
    t = clamp(t, 0, H.length - 1.0001)
    const i = Math.floor(t)
    const f = t - i
    const a = H[i]
    const b = H[i + 1]
    const u = this.dome.material.uniforms
    const mix = (k: 'zen' | 'hor' | 'glow' | 'sun' | 'sky' | 'gnd' | 'cloud', out: THREE.Color) => out.copy(ca.setHex(a[k])).lerp(cb.setHex(b[k]), f)
    const num = (k: 'sunI' | 'el' | 'az' | 'hemi' | 'cloudA' | 'env' | 'exp') => lerp(a[k], b[k], f)
    mix('zen', u.zen.value); mix('hor', u.hor.value); mix('glow', u.glow.value); mix('cloud', u.cloud.value)
    u.cloudA.value = num('cloudA')
    u.stars.value = clamp(t - 3, 0, 1)
    u.drift.value = time * 0.0035
    const el = THREE.MathUtils.degToRad(num('el'))
    const az = THREE.MathUtils.degToRad(num('az'))
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
    // à noite o brilho residual do horizonte fica atrás da torre
    u.sunDir.value.copy(t > 2.4 ? new THREE.Vector3(-0.55, 0.06, -0.83) : dir)
    mix('sun', this.sun.color)
    this.sun.intensity = num('sunI')
    this.sun.position.copy(target).addScaledVector(dir, 160)
    this.sun.target.position.copy(target)
    const cam = this.sun.shadow.camera
    if (Math.abs(extent - this.lastExt) > 0.5) {
      cam.left = cam.bottom = -extent
      cam.right = cam.top = extent
      cam.near = 10
      cam.far = 330
      cam.updateProjectionMatrix()
      this.sun.shadow.normalBias = extent > 40 ? 0.06 : 0.02
      this.lastExt = extent
    }
    mix('sky', this.hemi.color); mix('gnd', this.hemi.groundColor)
    this.hemi.intensity = num('hemi')
    this.exposure = num('exp')
    this.haze.copy(u.hor.value)
    ;(this.scene.fog as THREE.Fog).color.copy(this.haze)
    this.hillMats.forEach((m) => { m.uniforms.a.value.copy(u.zen.value).multiplyScalar(0.42); m.uniforms.b.value.copy(this.haze) })
    this.scene.environmentIntensity = num('env')
    const q = Math.round(t * STEP) / STEP
    if (q !== this.last) {
      this.last = q
      let e = this.envs.get(q)
      if (!e) {
        const pm = new THREE.PMREMGenerator(this.gl)
        ;((this.envScene.getObjectByName('g') as THREE.Mesh).material as THREE.MeshBasicMaterial).color.copy(this.hemi.groundColor).multiplyScalar(0.8)
        const tm = this.gl.toneMapping
        this.gl.toneMapping = THREE.NoToneMapping
        e = pm.fromScene(this.envScene, 0.01, 0.1, 100, { size: quality.env }).texture
        this.gl.toneMapping = tm
        pm.dispose()
        this.envs.set(q, e)
      }
      this.scene.environment = e
    }
  }

  /** Prepara a luz ambiente de cada hora antes da rolagem, uma por quadro. */
  warm(from = 0, to = 3.75) {
    const out: (() => void)[] = []
    const o = new THREE.Vector3()
    for (let q = from; q <= to + 1e-6; q += 1 / STEP) out.push(() => this.set(q, o, 60, 0))
    return out
  }
}
