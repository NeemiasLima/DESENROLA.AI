import * as THREE from 'three'
import { hdri } from '../assets'
import { Crane, Excavator, Loader, Truck } from '../parts/machines'
import { quality } from '../../lib/quality'
import { clamp, lerp, outCubic, seg, smooth, sseg, track } from '../../lib/math'
import { fitFov, type Frame, type SceneModule } from '../scene'

/** Base de estúdio: fundo transparente (a direção gráfica é HTML) e sombra real no piso. */
abstract class Studio implements SceneModule {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(26, 1.6, 0.1, 400)
  exposure = 1
  toneMapping = THREE.NeutralToneMapping
  protected key = new THREE.DirectionalLight(0xffffff, 3.2)
  protected fill = new THREE.DirectionalLight(0xffffff, 0.8)
  protected floor: THREE.Mesh
  constructor(env: 'studio' | 'warehouse', envI: number, shadow: number) {
    const s = this.scene
    s.environment = hdri(env)
    s.environmentIntensity = envI
    this.key.castShadow = true
    this.key.shadow.mapSize.setScalar(Math.min(2048, quality.shadow))
    Object.assign(this.key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 })
    this.key.shadow.bias = -0.0003
    this.key.shadow.normalBias = 0.02
    this.key.shadow.radius = 6
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: shadow }))
    this.floor.receiveShadow = true
    s.add(this.key, this.key.target, this.fill, this.floor)
  }
  abstract update(f: Frame): void
  protected shot(k: number[], aspect: number, keep: number) {
    const c = this.camera
    c.position.set(k[0], k[1], k[2]); c.lookAt(k[3], k[4], k[5]); c.aspect = aspect
    c.fov = fitFov(k[6], aspect, 16 / 9, keep)
  }
}

export class Machines extends Studio {
  stops = [0.15, 0.5, 0.85]
  private loader = new Loader()
  private exc = new Excavator()
  private crane = new Crane()
  constructor(_: THREE.WebGLRenderer) {
    super('studio', 0.5, 0.42)
    this.scene.add(this.loader.root, this.exc.root, this.crane.root)
  }
  update({ p, time, aspect }: Frame) {
    const q = p * 3
    const i = Math.min(2, Math.floor(q))
    const t = clamp(q - i)
    this.loader.root.visible = i === 0
    this.exc.root.visible = i === 1
    this.crane.root.visible = i === 2
    this.floor.visible = i < 2
    this.key.intensity = 2.5; this.fill.intensity = 0.5
    this.key.position.set(7, 12, 9); this.key.target.position.set(0, 1, 0)
    this.fill.position.set(-9, 4, 6)
    if (i === 0) {
      // entra rodando, ergue os braços e despeja
      const run = outCubic(seg(t, 0, 0.3))
      const out = seg(t, 0.9, 1)
      const x = lerp(-17, 1.6, run) + out * out * 15
      this.loader.root.position.set(x, 0, 0)
      this.loader.root.rotation.y = Math.PI / 2 - 0.42 * sseg(t, 0.12, 0.6)
      this.loader.pose(sseg(t, 0.26, 0.62), sseg(t, 0.6, 0.76) * 1.05 - 0.15, x, Math.sin(run * Math.PI) * -0.1)
      this.shot(track(t, [[0, 0, 1.35, 21, 0.4, 2.15, 0, 26], [0.5, 1.5, 1.2, 19, 0.5, 2.35, 0, 26], [1, 4, 1.9, 19, 0.7, 2.4, 0, 26]]), aspect, 0.72)
    } else if (i === 1) {
      const run = outCubic(seg(t, 0, 0.22))
      this.exc.root.position.set(lerp(15, 0.5, run), 0, -0.4)
      this.exc.root.rotation.y = -Math.PI / 2 + 0.42
      const k = track(t, [[0, 0, -0.1, 0.1, 0.3], [0.25, 0, -0.1, 0.1, 0.3], [0.42, 0.25, 0.18, -0.55, -0.45], [0.6, 0.3, 0.2, 0.3, 0.6], [0.78, 0.1, -0.28, 0.15, 0.75], [0.92, -0.5, -0.28, -0.5, -0.5], [1, -0.55, -0.28, -0.5, -0.5]])
      this.exc.pose(k[0], k[1], k[2], k[3])
      this.shot(track(t, [[0, -1, 1.5, 24, -0.2, 2.3, 0, 26], [0.5, -4.5, 1.3, 22, -0.4, 2.4, 0, 26], [1, -7, 2.6, 20.5, -0.4, 2.4, 0, 26]]), aspect, 0.72)
    } else {
      this.crane.root.position.set(0, 0, 0)
      this.crane.pose(0, lerp(0.95, 2.0, smooth(t)), lerp(14, 33, sseg(t, 0.15, 0.85)), lerp(17, 30, sseg(t, 0.1, 0.8)) + Math.sin(time * 0.6) * 0.1)
      this.key.intensity = 2.2; this.key.position.set(20, 70, 34); this.key.target.position.set(0, 38, 0)
      this.shot(track(t, [[0, 13, 8, 42, 1, 37, 2, 44], [0.5, 6, 14, 48, 0.5, 38.5, 0, 42], [1, -8, 24, 54, 1.5, 38.5, 0, 42]]), aspect, 0.5)
    }
    this.exposure = 1.02
  }
}

export class Logistics extends Studio {
  private truck = new Truck()
  private rim = new THREE.DirectionalLight(0xffffff, 3)
  private spot = new THREE.SpotLight(0xff6a2a, 260, 30, 0.8, 0.9, 1.6)
  constructor(_: THREE.WebGLRenderer) {
    super('warehouse', 0.75, 0.75)
    this.scene.add(this.truck.root, this.rim, this.spot, this.spot.target)
  }
  update({ p, time, aspect }: Frame) {
    const roll = lerp(0, 9, sseg(p, 0, 0.5))
    const z = -5 + sseg(p, 0, 0.22) * 5
    this.truck.root.position.set(0, 0, z)
    this.truck.pose(sseg(p, 0.7, 0.93), roll, sseg(p, 0.1, 0.25) * (1 - sseg(p, 0.28, 0.42)) * 0.34)
    this.key.position.set(8, 9, 8); this.key.intensity = 3.4
    this.fill.position.set(-8, 3, 4); this.fill.intensity = 0.5
    this.rim.position.set(-7, 7, -10); this.rim.intensity = 3.4
    this.spot.position.set(-6, 3.5, -6); this.spot.target.position.set(0, 1.5, 0)
    const c = track(p, [
      [0, -1.2, 1.15, 13.2, -1.75, 1.95, 0, 26],
      [0.17, 0.2, 0.95, 12.6, -1.8, 1.95, 0, 26],
      [0.36, 15.8, 1.5, 1.2, 0, 2.3, 0.1, 27],
      [0.46, 15.5, 1.4, -0.4, 0, 2.3, -0.1, 27],
      [0.6, 5.0, 0.72, 3.9, 0.6, 1.1, 2.6, 25],
      [0.68, 4.9, 0.8, 2.6, 0.6, 1.15, 1.6, 26],
      [0.88, 13.5, 2.5, -13, 0.7, 3.0, -0.4, 29],
      [1, 14.5, 2.0, -12, 0.7, 3.1, -0.3, 29],
    ])
    c[1] += Math.sin(time * 0.3) * 0.02
    this.shot(c, aspect, track(p, [[0, 0.2], [0.17, 0.3], [0.36, 0.95], [0.5, 0.9], [0.62, 0.15], [0.88, 0.85], [1, 0.85]])[0])
  }
}
