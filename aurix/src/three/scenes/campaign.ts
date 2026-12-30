import * as THREE from 'three'
import { hdri } from '../assets'
import { Crane, Excavator, Loader } from '../parts/machines'
import { BOX, Rig } from '../parts/rig'
import { cota } from '../parts/kit'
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
  constructor(env: 'studio', envI: number, shadow: number) {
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

/** A carreta do prólogo no estúdio: frente, perfil, rodado e três quartos. Ela aponta para +x e é vista pelo lado do motorista. */
export class Logistics extends Studio {
  stops = [0.1, 0.42, 0.64, 0.95]
  private rig: Rig
  private lamps: (k: number) => void
  private rim = new THREE.DirectionalLight(0xffffff, 3)
  /** medidas lidas do próprio modelo, desenhadas em torno dele no quadro de perfil */
  private dims = [
    cota(new THREE.Vector3(0, -0.75, -1.3), new THREE.Vector3(-15.21, -0.75, -1.3), '15,2 m', 0.62),
    cota(new THREE.Vector3(BOX.x + BOX.L / 2, 4.55, -1.3), new THREE.Vector3(BOX.x - BOX.L / 2, 4.55, -1.3), '12,19 m', 0.62),
  ]
  constructor(gl: THREE.WebGLRenderer) {
    super('studio', 0.4, 0)
    this.rig = new Rig(gl)
    this.rig.paint()
    this.lamps = this.rig.lamps()
    this.key.castShadow = false // sombra de contato já vem calculada com o modelo
    this.floor.visible = false
    this.scene.add(this.rig.root, this.rim, this.rim.target)
    // vistas pelo lado -z: o texto é espelhado para continuar legível
    this.dims.forEach((d) => { d.group.rotation.set(0, Math.PI, 0); this.rig.root.add(d.group) })
  }
  update({ p, time, aspect }: Frame) {
    const x = -9 * (1 - outCubic(seg(p, 0, 0.24))) + Math.sin(time * 0.5) * 0.002
    this.rig.root.position.x = x
    this.rig.roll(x)
    this.lamps(lerp(0.15, 2.4, sseg(p, 0.02, 0.12)))
    this.rig.light(lerp(0.55, 0.85, sseg(p, 0.1, 0.36)))
    this.key.position.set(9, 10, -14); this.key.target.position.set(-6, 1.5, 0); this.key.intensity = 2
    this.fill.position.set(14, 3, 2); this.fill.target.position.set(0, 1.5, 0); this.fill.intensity = 0.7
    this.rim.position.set(-16, 9, 12); this.rim.target.position.set(-4, 2, 0); this.rim.intensity = 2.6
    this.dims.forEach((d, i) => d.set(sseg(p, 0.34 + i * 0.02, 0.41 + i * 0.02) * (1 - sseg(p, 0.5, 0.54))))
    const n = clamp((1.5 - aspect) / 1)
    const c = track(p, [
      [0, 17, 1.25, -1.6, 0, 2.05, lerp(2.3, 0, n), 24],
      [0.2, 13.5, 1.05, -1.9, 0, 2.05, lerp(2.2, 0, n), 24],
      [0.36, -6.9, 1.7, -27, -7.6, 2.3, 0, 27],
      [0.47, -8.1, 1.6, -27, -7.8, 2.3, 0, 27],
      [0.59, -0.2, 0.85, -6.3, -1.55, 0.98, -1.1, 26],
      [0.65, -0.7, 0.85, -6.2, -1.75, 0.98, -1.1, 26],
      [0.73, -4.9, 0.8, -6.1, -4.9, 0.95, -1.1, 27],
      [0.9, 9.6, 1.5, -11.8, lerp(-0.4, -3.8, n), 2.4, lerp(2.2, 0, n), 30],
      [1, 10.6, 1.35, -11.2, lerp(-0.4, -3.8, n), 2.4, lerp(2.2, 0, n), 30],
    ])
    c[1] += Math.sin(time * 0.3) * 0.02
    this.shot(c, aspect, track(p, [[0, 0.25], [0.2, 0.25], [0.36, 0.62], [0.5, 0.62], [0.62, 0.15], [0.72, 0.15], [0.9, 0.6], [1, 0.6]])[0])
  }
}
