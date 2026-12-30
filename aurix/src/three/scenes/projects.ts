import * as THREE from 'three'
import { model, texture } from '../assets'
import { mats, worldUV } from '../materials'
import { box, boxGeo, instances, leafMat, mat4, merged, shadows, treeParts } from '../parts/kit'
import { Tower } from '../parts/tower'
import { Truck } from '../parts/machines'
import { Sky } from '../sky'
import { quality } from '../../lib/quality'
import { clamp, lerp, rng, track } from '../../lib/math'
import { fitFov, type Frame, type SceneModule } from '../scene'

/** Quatro maquetes navegáveis: industrial, corporativo, estruturas e infraestrutura. */
export class Projects implements SceneModule {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 1600)
  exposure = 1
  stops = [0.12, 0.37, 0.62, 0.87]
  private air: Sky
  private g: THREE.Group[] = []
  private tower = new Tower()
  private bridge: THREE.Object3D
  private trolley: THREE.Object3D
  private jib: THREE.Object3D
  private trucks: Truck[] = []
  private hall = new THREE.PointLight(0xfff0dc, 0, 60, 1.4)
  private ground: THREE.Mesh

  constructor(gl: THREE.WebGLRenderer) {
    const s = this.scene
    this.air = new Sky(s, gl, Math.min(2048, quality.shadow))
    for (let i = 0; i < 4; i++) { const q = new THREE.Group(); this.g.push(q); s.add(q) }
    const plain = worldUV(new THREE.MeshStandardMaterial({ map: texture('slab_c'), color: 0x8f9a63, roughness: 1 }), 24)
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(1300, 1300).rotateX(-Math.PI / 2), plain)
    this.ground.position.y = -0.3; this.ground.receiveShadow = true
    s.add(this.ground)
    const pave = (w: number, d: number, m: THREE.Material, x = 0, z = 0) => { const o = box(w, 0.3, d, m, x, -0.17, z); o.castShadow = false; return o }
    const trees = (list: THREE.Matrix4[], seed: number) => { const p = treeParts(seed); return [instances(p.trunk, new THREE.MeshStandardMaterial({ color: 0x5a4a3b, roughness: 1 }), list), instances(p.leaf, leafMat(), list)] }
    const r = rng(33)

    // industrial
    const f = shadows(model('buildings/factory-hall.glb').clone(true))
    f.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined; if (m && 'transmission' in m && m.transmission > 0) { const c = m.clone(); c.transmission = 0; c.transparent = true; c.opacity = 0.35; (o as THREE.Mesh).material = c } })
    this.bridge = f.getObjectByName('crane_bridge')!; this.trolley = f.getObjectByName('crane_trolley')!
    const f2 = f.clone(true); f2.position.x = 27.5
    this.hall.position.set(0, 8.5, 0)
    this.g[0].add(f, f2, pave(120, 96, mats.slab(), 10, 14), this.hall, ...trees(Array.from({ length: 16 }, (_, i) => mat4(-50 + i * 8, 0, -44 - r() * 12, r() * 6, 1.2 + r() * 0.6)), 4))
    for (const [x, z, ry] of [[-21, 24, 2.7], [22, 36, 3.5]]) { const t = new Truck(); t.root.position.set(x, 0, z); t.root.rotation.y = ry; t.pose(0, 0); this.trucks.push(t); this.g[0].add(t.root) }
    // corporativo
    this.g[1].add(this.tower.group, pave(110, 90, mats.slab()), ...trees(Array.from({ length: 14 }, (_, i) => mat4(-39 + i * 6, 0, 24 + (i % 2) * 9, r() * 6, 1 + r() * 0.3)), 8))
    // estruturas
    const k = shadows(model('buildings/skyscraper-construction.glb').clone(true))
    k.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (!m) return; const c = m.clone(); (o as THREE.Mesh).material = c; if (/crane|warning|orange/.test(m.name)) c.color.setHex(0xff4a10); if (/glass/.test(m.name)) { c.color.setHex(0x51707f); c.roughness = 0.08; c.metalness = 0.2 } if (c.color.g > c.color.r * 1.15 && !/glass|blue/.test(m.name)) c.color.setHex(0x3c4246); if (/jib/.test(m.name)) { c.map = null; c.color.setHex(0xf54d02); c.metalness = 0.1; c.metalnessMap = null } if (/body/.test(m.name)) c.color.setScalar(0.78) })
    this.jib = k.getObjectByName('skyscraper-under-construction_jib')!
    this.g[2].add(k, pave(70, 70, mats.concrete()))
    // infraestrutura: viaduto em balanços sucessivos, modelado para o conceito
    const con = mats.concrete()
    const via = this.g[3]
    const deck: THREE.BufferGeometry[] = []
    const SP = 46, H = 27
    const n = 7
    const X = (i: number) => (i - n / 2) * SP
    for (let i = 0; i < n; i++) for (let j = 0; j < 16; j++) {
      const a = (j + 0.5) / 16
      const d = 2.0 + 2.8 * Math.pow(Math.abs(a - 0.5) * 2, 2.2)
      deck.push(boxGeo(SP / 16 + 0.01, d, 6.4, X(i) + a * SP, H - d / 2 - 0.35, 0))
    }
    deck.push(boxGeo(SP * n, 0.36, 13, 0, H - 0.18, 0))
    via.add(merged(deck, con))
    const pier: THREE.BufferGeometry[] = []
    for (let i = 0; i <= n; i++) for (const z of [-1.9, 1.9]) pier.push(boxGeo(1.5, H - 4.6, 1.7, X(i), (H - 4.6) / 2 - 0.3, z)), pier.push(boxGeo(4.2, 1.3, 8, X(i), 0.3, 0))
    via.add(merged(pier, con))
    const asp = box(SP * n, 0.06, 11.4, worldUV(new THREE.MeshStandardMaterial({ map: texture('asphalt_c'), roughness: 0.95 }), 6), 0, H + 0.03, 0)
    const rail: THREE.BufferGeometry[] = []
    for (const z of [-6.2, 6.2]) rail.push(boxGeo(SP * n, 0.85, 0.28, 0, H + 0.42, z))
    const dash = instances(new THREE.BoxGeometry(3, 0.02, 0.14), mats.white(), Array.from({ length: 40 }, (_, i) => mat4(-160 + i * 8, H + 0.07, 0)))
    via.add(asp, merged(rail, mats.white()), dash)
    const tr = new Truck(); this.trucks.push(tr); tr.root.rotation.y = Math.PI / 2; via.add(tr.root)
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1300, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x24414a, roughness: 0.08, metalness: 0.1, normalMap: texture('slab_n'), normalScale: new THREE.Vector2(0.25, 0.25) }))
    ;(water.material as THREE.MeshStandardMaterial).normalMap!.repeat.set(1, 1)
    water.rotation.y = 1.35; water.position.y = -0.16
    via.add(water, ...trees(Array.from({ length: quality.trees * 2 }, () => { let x = 0, z = 0; do { x = (r() - 0.5) * 300; z = (r() - 0.5) * 220 } while (Math.abs(x * Math.cos(1.2) * 0.98 + z * 0.22) < 62 || Math.abs(z) < 13); return mat4(x, -0.3, z, r() * 6, 1.5 + r() * 1.2) }), 14))
  }

  update({ p, time, aspect }: Frame) {
    const q = clamp(p) * 4
    const i = Math.min(3, Math.floor(q))
    const t = clamp(q - i)
    this.g.forEach((g, k) => { g.visible = k === i })
    let c: number[]
    let hour = 1.2
    let ext = 50
    const tg = new THREE.Vector3(0, 5, 0)
    this.hall.intensity = 0
    if (i === 0) {
      this.bridge.position.z = lerp(9, -9, 0.5 + 0.5 * Math.sin(time * 0.12)); this.trolley.position.x = Math.sin(time * 0.21) * 4
      c = track(t, [[0, -25, 7, 52, 5, 5.2, 6, 36], [0.42, -7, 3.6, 41, 1, 5, 4, 38], [0.8, 0, 3.4, 15, 0, 4.2, -14, 50], [1, 0.5, 3.4, 11, 0, 4.2, -14, 52]])
      hour = 1.75; this.hall.intensity = 70 * clamp((t - 0.35) * 3)
    } else if (i === 1) {
      this.tower.update(99, 0.9, false)
      c = track(t, [[0, 40, 3, 62, -2, 30, 0, 46], [1, 4, 7, 92, 0, 33, 0, 42]])
      hour = 2.75; ext = 66; tg.y = 25
    } else if (i === 2) {
      this.jib.rotation.y = time * 0.06 + t * 0.8
      c = track(t, [[0, 46, 40, 46, 0, 30, 0, 38], [1, -42, 22, 58, 0, 29, 0, 40]])
      hour = 1.05; ext = 46; tg.y = 25
    } else {
      this.trucks[2].root.position.set(((time * 7) % 260) - 130, 27.07, 2.9); this.trucks[2].pose(0, time * 7)
      c = track(t, [[0, -82, 9, 62, 6, 19, 0, 36], [1, -40, 44, 82, 14, 18, 0, 36]])
      hour = 1.8; ext = 95; tg.y = 14
    }
    const cam = this.camera
    cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); cam.aspect = aspect
    cam.fov = Math.min(82, fitFov(c[6], aspect, 16 / 9, 0.5))
    this.air.set(hour, tg, ext, time)
    this.exposure = this.air.exposure
    ;(this.scene.fog as THREE.Fog).near = 60; (this.scene.fog as THREE.Fog).far = 640
  }
}
