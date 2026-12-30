import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { boxGeo, cylGeo, merged } from './kit'
import { mats, worldUV } from '../materials'
import { texture } from '../assets'
import { rng } from '../../lib/math'

const rb = (w: number, h: number, d: number, r: number, x: number, y: number, z: number): THREE.BufferGeometry => new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y, z)
const lib = new Map<string, THREE.MeshStandardMaterial>()
const mat = (k: string, p: THREE.MeshStandardMaterialParameters) => { let m = lib.get(k); if (!m) lib.set(k, (m = new THREE.MeshStandardMaterial(p))); return m }
const fabric = () => mat('fabric', { color: 0x4a4d50, roughness: 0.96 })
const leather = () => mat('leather', { color: 0x1a1b1d, roughness: 0.55 })
const stone = () => { let m = lib.get('stone'); if (!m) lib.set('stone', (m = worldUV(new THREE.MeshStandardMaterial({ color: 0xf0eeea, map: texture('concrete_c'), roughness: 0.32 }), 6))); return m }
export const oak = () => { let m = lib.get('oak'); if (!m) lib.set('oak', (m = worldUV(new THREE.MeshStandardMaterial({ color: 0xd9c3a8, map: texture('oak_c'), roughness: 0.55 }), 1.8))); return m }
const G = (...o: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...o); return g }

export function chair() {
  const shell = merged([rb(0.48, 0.07, 0.47, 0.03, 0, 0.47, 0), new RoundedBoxGeometry(0.46, 0.44, 0.05, 3, 0.024).rotateX(-0.16).translate(0, 0.75, -0.235)], leather())
  const legs = merged([cylGeo(0.024, 0.34, 0, 0.27, 0), ...[0, 1, 2, 3, 4].map((i) => boxGeo(0.29, 0.024, 0.035, 0.15, 0.085, 0).rotateY((i * Math.PI * 2) / 5)), ...[0, 1, 2, 3, 4].map((i) => new THREE.SphereGeometry(0.032, 8, 6).translate(0.29, 0.035, 0).rotateY((i * Math.PI * 2) / 5)), boxGeo(0.045, 0.2, 0.02, 0, 0.52, -0.24)], mats.steel())
  return G(shell, legs)
}
export function stool() {
  return G(merged([rb(0.4, 0.06, 0.38, 0.028, 0, 0.72, 0), rb(0.4, 0.17, 0.035, 0.016, 0, 0.86, -0.18)], leather()), merged([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => cylGeo(0.012, 0.72, 0, 0, 0, 6).rotateZ(x * 0.07).rotateX(-z * 0.07).translate(x * 0.17, 0.35, z * 0.16)).concat([boxGeo(0.36, 0.014, 0.014, 0, 0.24, 0.18), boxGeo(0.36, 0.014, 0.014, 0, 0.24, -0.18)]), mats.black()))
}
export function meetingTable() {
  const g = G(merged([rb(4.4, 0.045, 1.35, 0.012, 0, 0.745, 0)], oak()), merged([-1.55, 1.55].flatMap((x) => [boxGeo(0.09, 0.7, 0.05, x, 0.37, -0.42), boxGeo(0.09, 0.7, 0.05, x, 0.37, 0.42), boxGeo(0.09, 0.04, 0.95, x, 0.7, 0), boxGeo(0.09, 0.03, 0.95, x, 0.025, 0)]), mats.black()))
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const c = chair(); c.position.set(-1.55 + i * 1.03, 0, s * 0.98); c.rotation.y = s > 0 ? Math.PI + (i % 2) * 0.12 : (i % 3) * 0.1; g.add(c) }
  const lap = merged([boxGeo(0.33, 0.012, 0.23, -0.5, 0.775, -0.3), new THREE.BoxGeometry(0.33, 0.21, 0.008).rotateX(-0.25).translate(-0.5, 0.875, -0.44)], mats.graphite())
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.59).rotateX(-Math.PI / 2).rotateY(0.12), mat('paper', { color: 0xf2f3f1, roughness: 0.9 }))
  plan.position.set(0.75, 0.771, 0.12)
  g.add(lap, plan)
  return g
}
export function sofa() {
  return G(merged([rb(2.6, 0.26, 0.95, 0.06, 0, 0.26, 0), rb(1.24, 0.17, 0.78, 0.06, -0.63, 0.45, 0.06), rb(1.24, 0.17, 0.78, 0.06, 0.63, 0.45, 0.06), rb(1.24, 0.42, 0.2, 0.08, -0.63, 0.64, -0.36), rb(1.24, 0.42, 0.2, 0.08, 0.63, 0.64, -0.36), rb(0.16, 0.44, 0.95, 0.06, -1.36, 0.36, 0), rb(0.16, 0.44, 0.95, 0.06, 1.36, 0.36, 0)], fabric()), merged([[-1.2, -0.38], [1.2, -0.38], [-1.2, 0.38], [1.2, 0.38]].map(([x, z]) => cylGeo(0.015, 0.13, x, 0.065, z)), mats.black()))
}
export function armchair() {
  return G(merged([rb(0.8, 0.2, 0.78, 0.07, 0, 0.38, 0), rb(0.8, 0.5, 0.16, 0.07, 0, 0.62, -0.33), rb(0.12, 0.3, 0.7, 0.05, -0.4, 0.48, 0), rb(0.12, 0.3, 0.7, 0.05, 0.4, 0.48, 0)], mat('rust', { color: 0xa8481f, roughness: 0.92 })), merged([[-0.32, -0.28], [0.32, -0.28], [-0.32, 0.28], [0.32, 0.28]].map(([x, z]) => cylGeo(0.014, 0.28, x, 0.14, z)), mats.black()))
}
export function lowTable() {
  return G(merged([cylGeo(0.55, 0.035, 0, 0.36, 0, 40)], stone()), merged([cylGeo(0.05, 0.34, 0, 0.18, 0), cylGeo(0.3, 0.02, 0, 0.01, 0, 32)], mats.black()))
}
export function counter(w = 5) {
  const slats: THREE.BufferGeometry[] = []
  for (let x = -w / 2 + 0.06; x < w / 2; x += 0.075) slats.push(boxGeo(0.042, 0.86, 0.03, x, 0.5, 0.39))
  return G(merged([boxGeo(w, 0.06, 0.95, 0, 1.0, 0), boxGeo(0.06, 1, 0.95, -w / 2 + 0.03, 0.5, 0), boxGeo(0.06, 1, 0.95, w / 2 - 0.03, 0.5, 0)], stone()), merged([boxGeo(w - 0.12, 0.88, 0.7, 0, 0.5, 0)], mats.black()), merged(slats, oak()))
}
export function desk() {
  const g = G(merged([rb(1.6, 0.03, 0.75, 0.01, 0, 0.73, 0)], mats.white()), merged([[-0.75, 0.33], [0.75, 0.33], [-0.75, -0.33], [0.75, -0.33]].map(([x, z]) => boxGeo(0.035, 0.72, 0.035, x, 0.36, z)), mats.black()), merged([boxGeo(0.62, 0.36, 0.025, 0, 1.08, -0.2), boxGeo(0.04, 0.2, 0.03, 0, 0.85, -0.21), boxGeo(0.22, 0.012, 0.16, 0, 0.75, -0.2)], mats.black()))
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.59, 0.33), mat('screen', { color: 0x0a0d10, emissive: 0x9fb6c4, emissiveIntensity: 0.45, roughness: 0.3 }))
  scr.position.set(0, 1.08, -0.186)
  const c = chair(); c.position.set(0.05, 0, 0.62); c.rotation.y = Math.PI + 0.2
  g.add(scr, c)
  return g
}
export function pendant() {
  const lamp = merged([new THREE.CylinderGeometry(0.06, 0.22, 0.2, 28, 1, true).translate(0, 0, 0), cylGeo(0.006, 1.1, 0, 0.65, 0, 5)], mat('pend', { color: 0x141516, roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide }))
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.19, 24).rotateX(Math.PI / 2), mat('bulb', { color: 0xffffff, emissive: 0xffd6a1, emissiveIntensity: 3 }))
  bulb.position.y = -0.07
  return G(lamp, bulb)
}
export function plant(seed: number, h = 1.7) {
  const r = rng(seed)
  const L: THREE.BufferGeometry[] = []
  for (let i = 0; i < 26; i++) {
    const len = 0.55 + r() * 0.5
    const g = new THREE.PlaneGeometry(0.16 + r() * 0.07, len, 2, 5)
    const p = g.attributes.position
    for (let k = 0; k < p.count; k++) {
      const v = (p.getY(k) + len / 2) / len
      p.setX(k, p.getX(k) * Math.sin(Math.PI * Math.min(1, v * 0.94 + 0.06)) * 1.15)
      p.setZ(k, -Math.pow(v, 2) * 0.34 * len + Math.abs(p.getX(k)) * 0.35)
      p.setY(k, v * len)
    }
    g.computeVertexNormals()
    g.rotateX(0.25 + r() * 0.7).rotateY(r() * 6.28).translate(0, h * (0.32 + 0.45 * r()), 0)
    L.push(g)
  }
  const stems = [0, 1, 2, 3].map((i) => cylGeo(0.012, h * 0.7, Math.sin(i * 1.7) * 0.04, h * 0.42, Math.cos(i * 1.7) * 0.04, 5))
  return G(merged(L, mat('leaf', { color: 0x3c5a2e, roughness: 0.6, side: THREE.DoubleSide })), merged(stems, mat('stem', { color: 0x4c4430, roughness: 0.9 })), merged([new THREE.CylinderGeometry(0.24, 0.19, 0.42, 28).translate(0, 0.21, 0)], mats.graphite()))
}

// ---- canteiro interno ----
export function ladder(h = 2.3) {
  const g: THREE.BufferGeometry[] = []
  const lean = 0.24
  for (const s of [-1, 1]) {
    for (const x of [-0.24, 0.24]) g.push(new THREE.BoxGeometry(0.03, h, 0.065).translate(x * (s > 0 ? 1 : 0.85), 0, 0).rotateX(s * lean).translate(0, (h / 2) * Math.cos(lean), -s * Math.sin(lean) * (h / 2)))
    const n = Math.floor(h / 0.28)
    for (let i = 1; i < n; i++) { const y = i * 0.28; g.push(boxGeo(0.46, 0.026, s > 0 ? 0.075 : 0.025, 0, y, -s * Math.sin(lean) * (h - y / Math.cos(lean)))) }
  }
  return G(merged(g, mats.galv()), merged([boxGeo(0.54, 0.05, 0.2, 0, h * Math.cos(lean) + 0.01, 0)], mats.orange()))
}
export function workLight() {
  const legs = [0, 1, 2].map((i) => cylGeo(0.013, 1.35, 0, 0, 0, 6).rotateZ(0.42).translate(0.26, 0.6, 0).rotateY((i * Math.PI * 2) / 3))
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.02), mat('halo', { color: 0xffffff, emissive: 0xffc98a, emissiveIntensity: 7 }))
  lamp.position.set(0, 1.72, 0.052)
  return G(merged([...legs, cylGeo(0.016, 0.75, 0, 1.35, 0, 8)], mats.black()), merged([boxGeo(0.36, 0.26, 0.08, 0, 1.72, 0), boxGeo(0.42, 0.02, 0.02, 0, 1.58, 0)], mats.orange()), lamp)
}
export function bucket(m: THREE.Material = mats.white()) {
  return G(merged([new THREE.CylinderGeometry(0.155, 0.13, 0.34, 24, 1, false).translate(0, 0.17, 0), new THREE.TorusGeometry(0.156, 0.008, 6, 24).rotateX(Math.PI / 2).translate(0, 0.33, 0)], m))
}
export function coil() {
  const g: THREE.BufferGeometry[] = []
  for (let i = 0; i < 6; i++) g.push(new THREE.TorusGeometry(0.29 - (i % 2) * 0.03, 0.014, 6, 36).rotateX(Math.PI / 2 + (i - 3) * 0.02).translate((i % 3) * 0.01, 0.016 + i * 0.018, 0))
  return G(merged(g, mats.black()))
}
export function toolbox() {
  return G(merged([rb(0.56, 0.24, 0.28, 0.02, 0, 0.12, 0)], mats.orange()), merged([rb(0.57, 0.06, 0.29, 0.015, 0, 0.265, 0), boxGeo(0.24, 0.02, 0.03, 0, 0.33, 0), boxGeo(0.02, 0.05, 0.03, -0.12, 0.31, 0), boxGeo(0.02, 0.05, 0.03, 0.12, 0.31, 0)], mats.black()))
}
export function boardStack(n = 9) {
  const g: THREE.BufferGeometry[] = []
  for (let i = 0; i < n; i++) g.push(boxGeo(2.4, 0.0125, 1.2, ((i * 37) % 7) * 0.006, 0.1 + i * 0.0135, ((i * 17) % 5) * 0.006))
  return G(merged(g, mat('board', { color: 0xbab6aa, roughness: 0.95 })), merged([-0.9, 0, 0.9].map((x) => boxGeo(0.09, 0.09, 1.2, x, 0.045, 0)), mats.timber()))
}
export function scaffold() {
  const g: THREE.BufferGeometry[] = []
  for (const x of [-0.9, 0.9]) for (const z of [-0.38, 0.38]) g.push(cylGeo(0.022, 2, x, 1.08, z, 8))
  for (const y of [0.3, 0.75, 1.2, 1.65, 2.05]) for (const x of [-0.9, 0.9]) g.push(cylGeo(0.016, 0.76, x, y, 0, 6, 'z'))
  for (const z of [-0.38, 0.38]) { const L = Math.hypot(1.8, 0.95); g.push(cylGeo(0.013, L, 0, 0, 0, 6).rotateZ(Math.atan2(1.8, 0.95)).translate(0, 0.72, z), cylGeo(0.013, 1.8, 0, 0.25, z, 6, 'x'), cylGeo(0.013, 1.8, 0, 2.05, z, 6, 'x')) }
  const w = [-0.9, 0.9].flatMap((x) => [-0.38, 0.38].map((z) => cylGeo(0.06, 0.035, x, 0.06, z, 14, 'x')))
  return G(merged(g, mats.galv()), merged([boxGeo(1.86, 0.045, 0.7, 0, 1.24, 0)], mats.ply()), merged(w, mats.orangeDark()))
}
