import * as THREE from 'three'
import { model } from '../assets'

/** Medidas extraídas da geometria do Office Tower fornecido. */
export const T = {
  pitch: 3.7, slab0: 10, levels: 13, hx: 20, hz: 9, podX: 22.6, podZ: 11.6, podH: 9.6, roof: 57.6, bay: 40 / 27,
}
export const slabY = (k: number) => T.slab0 + T.pitch * k
/** Pavimento visitado pela câmera. */
export const ROOM = { k: 5, x0: -20 + 6 * T.bay, x1: -20 + 23 * T.bay, y: 28.5, z0: 0, z1: 9, h: 2.86 }

/**
 * Prepara o modelo original para ser montado: identifica cada componente solto da malha
 * (1.443 peças) e guarda o centro de cada um. O shader usa isso para trazer painéis,
 * montantes e caixilhos até a posição exata do modelo, sem deformar a volumetria.
 */
function tagComponents(mesh: THREE.Mesh) {
  const g = mesh.geometry
  const pos = g.attributes.position
  const n = pos.count
  const key = new Map<string, number>()
  const weld = new Int32Array(n)
  const v = new THREE.Vector3()
  const pts = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld)
    pts[i * 3] = v.x; pts[i * 3 + 1] = v.y; pts[i * 3 + 2] = v.z
    const k = `${Math.round(v.x * 200)},${Math.round(v.y * 200)},${Math.round(v.z * 200)}`
    let id = key.get(k)
    if (id === undefined) key.set(k, (id = key.size))
    weld[i] = id
  }
  const par = Int32Array.from({ length: key.size }, (_, i) => i)
  const find = (a: number) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a] } return a }
  const idx = g.index!
  for (let i = 0; i < idx.count; i += 3) {
    const a = find(weld[idx.getX(i)])
    const b = find(weld[idx.getX(i + 1)])
    const c = find(weld[idx.getX(i + 2)])
    par[b] = a
    par[find(c)] = a
  }
  const bb = new Map<number, number[]>()
  for (let i = 0; i < n; i++) {
    const r = find(weld[i])
    let b = bb.get(r)
    if (!b) bb.set(r, (b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]))
    for (let k = 0; k < 3; k++) { const q = pts[i * 3 + k]; if (q < b[k]) b[k] = q; if (q > b[k + 3]) b[k + 3] = q }
  }
  const out = new Float32Array(n * 4)
  for (let i = 0; i < n; i++) {
    const b = bb.get(find(weld[i]))!
    const big = b[4] - b[1] > 6 || b[3] - b[0] > 21
    out.set([(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2, big ? 1 : 0], i * 4)
  }
  g.setAttribute('aPart', new THREE.BufferAttribute(out, 4))
}

export class Tower {
  group = new THREE.Group()
  private u = { uRise: { value: 0 }, uCut: { value: 0 }, uLit: { value: 0 } }
  private lit: THREE.MeshStandardMaterial[] = []

  constructor() {
    const src = model('buildings/office-tower.glb')
    src.updateMatrixWorld(true)
    src.traverse((o) => {
      const s = o as THREE.Mesh
      if (!s.isMesh) return
      const m = s.clone()
      m.matrixWorld.copy(s.matrixWorld)
      if (!m.geometry.attributes.aPart) tagComponents(m) // uma única vez por modelo
      const mat = (s.material as THREE.MeshStandardMaterial).clone()
      mat.envMapIntensity = 1.25
      if (/lit/.test(mat.name)) { this.lit.push(mat); mat.emissiveMap ??= mat.map; mat.emissive.setHex(0xffb566) }
      this.patch(mat, true)
      const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
      this.patch(depth, false)
      m.material = mat
      m.customDepthMaterial = depth
      m.castShadow = m.receiveShadow = true
      m.frustumCulled = false
      this.group.add(m)
    })
  }

  private patch(mat: THREE.Material, color: boolean) {
    const inv = 'inverse(mat3(modelMatrix))'
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u)
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec4 aPart; uniform float uRise; varying vec3 vW; varying float vBig;
          float hh(vec3 p){ return fract(sin(dot(floor(p*7.), vec3(12.98,78.23,37.71)))*43758.5453); }`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vW = (modelMatrix * vec4(transformed, 1.)).xyz; vBig = aPart.w;
          if (aPart.w < .5) {
            float d = aPart.y + abs(aPart.x)*.10 + hh(aPart.xyz)*2.6;
            float t = clamp((uRise - d) / 10., 0., 1.);
            float e = 1. - pow(1. - t, 3.);
            vec3 o = abs(aPart.z) > 8.5 ? vec3(0., 0., sign(aPart.z)) : vec3(sign(aPart.x), 0., 0.);
            vec3 w = vW + o * (1. - e) * 6.5 + vec3(0., (1. - e) * -2.2, 0.);
            if (t <= 0.) w = aPart.xyz;
            transformed += ${inv} * (w - vW);
          }`)
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uRise, uCut, uLit; varying vec3 vW; varying float vBig;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          if (vBig > .5) {
            float lv = floor((vW.y - 9.) / 3.7);
            float q = vW.y < 9.7 ? vW.y : 9. + lv * 3.7;
            if (uRise < q + 1.5 + (vW.x + 23.) * .11) discard;
          }
          if (uCut > .5 && vW.x > ${ROOM.x0.toFixed(3)} && vW.x < ${ROOM.x1.toFixed(3)} && vW.y > 28.52 && vW.y < 31.3 && vW.z > .1) discard;`)
    }
    mat.customProgramCacheKey = () => 'tower' + color
  }

  /** rise: altura até onde a fachada já foi instalada. */
  update(rise: number, night: number, cut: boolean) {
    this.u.uRise.value = rise
    this.u.uCut.value = cut ? 1 : 0
    this.group.visible = rise > 0
    for (const m of this.lit) m.emissiveIntensity = night * 1.15
  }
}
