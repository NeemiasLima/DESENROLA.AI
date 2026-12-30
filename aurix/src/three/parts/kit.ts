import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GLYPHS, LOGO_W, solidPath, type Glyph } from '../../data/logo'
import { mats } from '../materials'
import { clamp, outCubic, rng } from '../../lib/math'
import { texture } from '../assets'

export const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
  o.position.set(x, y, z)
  o.castShadow = o.receiveShadow = true
  return o
}
export const boxGeo = (w: number, h: number, d: number, x = 0, y = 0, z = 0): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d).translate(x, y, z)
export const cylGeo = (r: number, h: number, x = 0, y = 0, z = 0, seg = 12, axis: 'x' | 'y' | 'z' = 'y'): THREE.BufferGeometry => {
  const g = new THREE.CylinderGeometry(r, r, h, seg)
  if (axis === 'x') g.rotateZ(Math.PI / 2)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  return g.translate(x, y, z)
}
export const merged = (geos: THREE.BufferGeometry[], m: THREE.Material) => {
  const g = mergeGeometries(geos.map((k) => (k.index ? k.toNonIndexed() : k)), false)!
  const o = new THREE.Mesh(g, m)
  o.castShadow = o.receiveShadow = true
  return o
}
export const shadows = (o: THREE.Object3D, cast = true, receive = true) => { o.traverse((k) => { if ((k as THREE.Mesh).isMesh) { k.castShadow = cast; k.receiveShadow = receive } }); return o }

/** Perfil I laminado, com raio de concordância, ao longo de Z, centrado. */
export function iBeam(len: number, h = 0.5, b = 0.26, tw = 0.016, tf = 0.026) {
  const s = new THREE.Shape()
  const r = Math.min(0.03, h * 0.05)
  const H = h / 2, B = b / 2, W = tw / 2
  s.moveTo(-B, -H); s.lineTo(B, -H); s.lineTo(B, -H + tf); s.lineTo(W + r, -H + tf); s.quadraticCurveTo(W, -H + tf, W, -H + tf + r)
  s.lineTo(W, H - tf - r); s.quadraticCurveTo(W, H - tf, W + r, H - tf); s.lineTo(B, H - tf); s.lineTo(B, H); s.lineTo(-B, H); s.lineTo(-B, H - tf)
  s.lineTo(-W - r, H - tf); s.quadraticCurveTo(-W, H - tf, -W, H - tf - r); s.lineTo(-W, -H + tf + r); s.quadraticCurveTo(-W, -H + tf, -W - r, -H + tf); s.lineTo(-B, -H + tf); s.closePath()
  return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 3 }).translate(0, 0, -len / 2)
}

/** Letra da marca extrudada como chapa, altura h, origem no centro da letra. */
export function glyphGeo(g: Glyph, i: number, h: number, depth: number) {
  const k = h / 100
  const toV = ([x, y]: [number, number]) => new THREE.Vector2((x - g.w / 2) * k, (50 - y) * k)
  const s = new THREE.Shape(g.solids[i].outer.map(toV))
  for (const o of g.solids[i].holes ?? []) s.holes.push(new THREE.Path(o.map(toV)))
  const bv = h * 0.006
  return new THREE.ExtrudeGeometry(s, { depth: depth - 2 * bv, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 2 }).translate(0, 0, -depth / 2 + bv)
}

const texCache = new Map<string, THREE.CanvasTexture>()
/** Marca aplicada (frota, tapume, contêineres). */
export function logoTexture(fg = '#f5f5f2', accent = '#ff5a1f', bg: string | null = null, sub = true) {
  const key = fg + accent + bg + sub
  const hit = texCache.get(key)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 320
  const x = c.getContext('2d')!
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, 1024, 320) }
  const s = 880 / LOGO_W
  x.setTransform(s, 0, 0, s, 72, sub ? 40 : 70)
  for (const g of GLYPHS) g.solids.forEach((o, i) => { x.fillStyle = o.accent ? accent : fg; x.fill(new Path2D(solidPath(g, i)), 'evenodd') })
  x.setTransform(1, 0, 0, 1, 0, 0)
  if (sub) {
    x.fillStyle = fg
    x.font = '600 40px "Archivo Variable", Arial, sans-serif'
    const t = 'ENGENHARIA & CONSTRUÇÃO'
    let w = 0
    for (const ch of t) w += x.measureText(ch).width
    const gap = (880 - w) / (t.length - 1)
    let px = 72
    for (const ch of t) { x.fillText(ch, px, 278); px += x.measureText(ch).width + gap }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  texCache.set(key, t)
  return t
}
export function logoPlane(w: number, fg?: string, accent?: string, sub = true, rough = 0.5) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, (w * 320) / 1024), new THREE.MeshStandardMaterial({ map: logoTexture(fg, accent, null, sub), transparent: true, roughness: rough, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }))
  m.receiveShadow = true
  return m
}

/** Conjunto instanciado de peças que "sobem" em ordem de obra. */
export interface Piece { x: number; y: number; z: number; w: number; h: number; d: number; t0: number; t1: number; grow: 'x' | 'y' | 'z' | 'drop' }
export class BuildSet {
  mesh: THREE.InstancedMesh
  private last = -1
  private m = new THREE.Matrix4()
  constructor(public pieces: Piece[], mat: THREE.Material) {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, pieces.length)
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.frustumCulled = false
    this.update(0)
  }
  update(p: number) {
    if (p === this.last) return
    this.last = p
    const q = this.pieces
    for (let i = 0; i < q.length; i++) {
      const b = q[i]
      const raw = clamp((p - b.t0) / Math.max(1e-5, b.t1 - b.t0))
      const t = outCubic(raw)
      if (raw <= 0) { this.m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, this.m); continue }
      let { x, y, z, w, h, d } = b
      if (b.grow === 'x') { x = b.x - w / 2 + (w * t) / 2; w *= t }
      else if (b.grow === 'y') { y = b.y - h / 2 + (h * t) / 2; h *= t }
      else if (b.grow === 'z') { z = b.z - d / 2 + (d * t) / 2; d *= t }
      else y += (1 - t) * 6
      this.m.makeScale(w, h, d).setPosition(x, y, z)
      this.mesh.setMatrixAt(i, this.m)
    }
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

export function instances(geo: THREE.BufferGeometry, mat: THREE.Material, list: THREE.Matrix4[]) {
  const o = new THREE.InstancedMesh(geo, mat, list.length)
  list.forEach((m, i) => o.setMatrixAt(i, m))
  o.castShadow = o.receiveShadow = true
  o.frustumCulled = false
  return o
}
const _o = new THREE.Object3D()
export function mat4(x: number, y: number, z: number, ry = 0, s: number | [number, number, number] = 1, rx = 0, rz = 0) {
  _o.position.set(x, y, z)
  _o.rotation.set(rx, ry, rz)
  if (typeof s === 'number') _o.scale.setScalar(s)
  else _o.scale.set(...s)
  _o.updateMatrix()
  return _o.matrix.clone()
}

/** Chapa trapezoidal (portão, tapume, contêiner): ondulação real em geometria. */
export function corrugated(w: number, h: number, pitch = 0.28, depth = 0.05) {
  const n = Math.round(w / pitch)
  const p = w / n
  const pts: [number, number][] = []
  for (let i = 0; i < n; i++) { const x = -w / 2 + i * p; pts.push([x, 0], [x + p * 0.35, 0], [x + p * 0.5, depth], [x + p * 0.85, depth]) }
  pts.push([w / 2, 0])
  const pos: number[] = []
  const uv: number[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, za] = pts[i]
    const [b, zb] = pts[i + 1]
    pos.push(a, 0, za, b, 0, zb, b, h, zb, a, 0, za, b, h, zb, a, h, za)
    uv.push(a / w + 0.5, 0, b / w + 0.5, 0, b / w + 0.5, 1, a / w + 0.5, 0, b / w + 0.5, 1, a / w + 0.5, 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

/** Portão de obra AURIX: duas folhas de correr. É o elo entre o prólogo e o canteiro. */
export function makeGate() {
  const g = new THREE.Group()
  const W = 9, Hh = 8.4
  const sheet = new THREE.MeshStandardMaterial({ color: 0x131518, metalness: 0.55, roughness: 0.52, side: THREE.DoubleSide })
  const leaf = (s: number) => {
    const l = new THREE.Group()
    const c = new THREE.Mesh(corrugated(W, Hh, 0.36, 0.07), sheet)
    c.position.set((s * W) / 2, 0, 0)
    c.castShadow = true
    const fr = merged([boxGeo(W, 0.22, 0.2, (s * W) / 2, 0.11), boxGeo(W, 0.22, 0.2, (s * W) / 2, Hh - 0.11), boxGeo(0.16, Hh, 0.2, s * 0.08, Hh / 2), boxGeo(0.22, Hh, 0.2, s * (W - 0.11), Hh / 2)], mats.graphite())
    const edge = box(0.05, Hh, 0.215, mats.orange(), s * 0.026, Hh / 2, 0)
    l.add(c, fr, edge)
    // cada folha carrega metade do X da marca
    const k = Hh * 0.62
    const X = GLYPHS[4]
    X.solids.forEach((_, i) => {
      const geo = glyphGeo(X, i, k, 0.05)
      const mt = (X.solids[i].accent ? mats.orange() : mats.white()).clone()
      mt.clippingPlanes = [new THREE.Plane(new THREE.Vector3(s, 0, 0), 0)]
      const m = new THREE.Mesh(geo, mt)
      m.position.set(0, Hh / 2, 0.13)
      l.add(m)
    })
    g.add(l)
    return l
  }
  const R = leaf(1)
  const L = leaf(-1)
  const planeOf = (l: THREE.Group) => { const out: THREE.Plane[] = []; l.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m?.clippingPlanes?.length) out.push(m.clippingPlanes[0]) }); return out }
  const pr = planeOf(R)
  const pl = planeOf(L)
  const wp = new THREE.Vector3()
  return {
    group: g, W, H: Hh,
    open(t: number) {
      const d = t * (W + 0.4)
      R.position.x = d; L.position.x = -d
      g.updateWorldMatrix(true, true)
      const n = new THREE.Vector3(1, 0, 0).transformDirection(g.matrixWorld)
      wp.setFromMatrixPosition(R.matrixWorld); pr.forEach((p) => p.setFromNormalAndCoplanarPoint(n, wp))
      wp.setFromMatrixPosition(L.matrixWorld); pl.forEach((p) => p.setFromNormalAndCoplanarPoint(n.clone().negate(), wp))
    },
  }
}

/** Contêiner de canteiro 6,1 × 2,6 × 2,4 m com marca. */
export function container(color: THREE.Material) {
  const g = new THREE.Group()
  const L = 6.1, H = 2.6, D = 2.44
  const side = corrugated(L - 0.2, H - 0.25, 0.27, 0.045)
  const end = corrugated(D - 0.2, H - 0.25, 0.27, 0.045)
  const parts = [side.clone().translate(0, 0.12, D / 2 - 0.05), side.clone().rotateY(Math.PI).translate(0, 0.12, -D / 2 + 0.05), end.clone().rotateY(Math.PI / 2).translate(L / 2 - 0.05, 0.12, 0), end.clone().rotateY(-Math.PI / 2).translate(-L / 2 + 0.05, 0.12, 0), boxGeo(L, 0.08, D, 0, H - 0.05, 0).toNonIndexed()]
  parts.forEach((p) => p.deleteAttribute('uv'))
  g.add(merged(parts, color))
  const fr: THREE.BufferGeometry[] = []
  for (const x of [-1, 1]) for (const z of [-1, 1]) fr.push(boxGeo(0.14, H, 0.14, x * (L / 2 - 0.07), H / 2, z * (D / 2 - 0.07)))
  for (const y of [0.08, H - 0.08]) for (const z of [-1, 1]) fr.push(boxGeo(L, 0.16, 0.12, 0, y, z * (D / 2 - 0.06)))
  g.add(merged(fr, mats.graphite()))
  const win = box(1.3, 0.95, 0.06, mats.black(), -1.5, 1.6, D / 2)
  const door = box(0.9, 2.05, 0.06, mats.graphite(), 2.1, 1.2, D / 2)
  const lg = logoPlane(1.9, '#f5f5f2', '#ff5a1f', false)
  lg.position.set(0.35, 1.6, D / 2 + 0.06)
  g.add(win, door, lg)
  return g
}

/** Árvore de copa volumétrica: cartões de folhagem com normais esféricas. */
export function treeParts(seed: number) {
  const r = rng(seed)
  const trunk: THREE.BufferGeometry[] = []
  const t = new THREE.CylinderGeometry(0.07, 0.14, 3, 8).translate(0, 1.5, 0)
  trunk.push(t)
  for (let i = 0; i < 6; i++) {
    const b = new THREE.CylinderGeometry(0.02, 0.055, 1.8, 5).translate(0, 0.9, 0).rotateZ(0.55 + r() * 0.4).rotateY((i / 6) * 6.28 + r())
    trunk.push(b.translate(0, 2.2 + r() * 0.8, 0))
  }
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = []
  const c = new THREE.Vector3(0, 4.3, 0)
  for (let i = 0; i < 46; i++) {
    const th = r() * 6.283, ph = Math.acos(2 * r() - 1), q = 0.55 + 0.45 * Math.cbrt(r())
    const p = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * 1.45 * q, Math.cos(ph) * 1.7 * q, Math.sin(ph) * Math.sin(th) * 1.45 * q)
    const s = 0.75 + r() * 0.45
    const e = new THREE.Euler(r() * 6.28, r() * 6.28, r() * 6.28)
    const n = p.clone().normalize().lerp(new THREE.Vector3(0, 1, 0), 0.25).normalize()
    const sh = 0.55 + 0.45 * clamp((p.y / 1.7 + 1) / 2) * q
    const vs = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([x, y]) => new THREE.Vector3(x, y, 0).applyEuler(e).add(p).add(c))
    for (const k of [0, 1, 2, 0, 2, 3]) {
      pos.push(vs[k].x, vs[k].y, vs[k].z); nor.push(n.x, n.y, n.z)
      uv.push(k === 1 || k === 2 ? 1 : 0, k >= 2 ? 1 : 0); col.push(sh, sh, sh)
    }
  }
  const leaf = new THREE.BufferGeometry()
  leaf.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  leaf.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  leaf.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  leaf.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return { trunk: mergeGeometries(trunk)!, leaf }
}
export const leafMat = () => new THREE.MeshStandardMaterial({ map: texture('leaves'), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, vertexColors: true, color: 0xc4d2a0 })

/** Linha de cota no espaço 3D: traço, arremates a 45° e medida. Cresce a partir do centro. */
export function cota(a: THREE.Vector3, b: THREE.Vector3, label: string, size = 0.42, color = 0xf5f5f2, flip = false) {
  const g = new THREE.Group()
  const L = a.distanceTo(b)
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true })
  const hot = new THREE.MeshBasicMaterial({ color: 0xff5a1f, toneMapped: false, transparent: true })
  const line = new THREE.Mesh(new THREE.BoxGeometry(L, 0.022, 0.005), m)
  const ends = [-1, 1].map((k) => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.4, 0.006).rotateZ(-Math.PI / 4), hot); e.userData.k = k; return e })
  const c = document.createElement('canvas'); c.width = 512; c.height = 128
  const x = c.getContext('2d')!
  x.font = '500 92px "Archivo Variable", Arial, sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 256, 68)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(size * 4, size), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, depthWrite: false, toneMapped: false }))
  tag.position.y = size * 0.72
  g.add(line, ...ends, tag)
  g.position.copy(a).lerp(b, 0.5)
  const d = b.clone().sub(a).normalize()
  g.rotation.z = Math.atan2(d.y, d.x)
  if (flip) g.rotation.y = Math.PI
  return {
    group: g,
    set(k: number) {
      g.visible = k > 0.001
      if (!g.visible) return
      line.scale.x = Math.max(0.001, k)
      ends.forEach((e) => { e.position.x = (e.userData.k as number) * (L / 2) * k })
      const o = clamp((k - 0.55) / 0.45)
      ;(tag.material as THREE.MeshBasicMaterial).opacity = o
    },
  }
}
