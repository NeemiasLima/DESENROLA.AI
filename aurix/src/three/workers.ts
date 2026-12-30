import * as THREE from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { model, raw } from './assets'
import { mats } from './materials'

export type ClipName = 'walk' | 'hammer' | 'inspect' | 'direct' | 'survey' | 'overhead' | 'kneel'
export type Person = 'engineer' | 'operator' | 'foreman'
export const WALK_SPEED = 1.48 // m/s medidos no pé de apoio do clipe original

interface Header { fps: number; bones: string[]; clips: { name: ClipName; frames: number; offset: number }[] }

let clips: Map<string, (hip: THREE.Vector3) => THREE.AnimationClip> | null = null
function library() {
  if (clips) return clips
  clips = new Map()
  const hd = raw<Header>('workers/clips.json')
  const bin = new Int16Array(raw<ArrayBuffer>('workers/clips.bin'))
  const nb = hd.bones.length
  for (const c of hd.clips) {
    const n = c.frames
    const times = Float32Array.from({ length: n + 1 }, (_, i) => i / hd.fps)
    const tracks = hd.bones.map((b, bi) => {
      const v = new Float32Array((n + 1) * 4)
      for (let i = 0; i <= n; i++) for (let k = 0; k < 4; k++) v[i * 4 + k] = bin[c.offset + ((i % n) * nb + bi) * 4 + k] / 32767
      return new THREE.QuaternionKeyframeTrack(`${b}.quaternion`, times as unknown as number[], v as unknown as number[])
    })
    const ho = c.offset + n * nb * 4
    clips.set(c.name, (hip) => {
      const v = new Float32Array((n + 1) * 3)
      for (let i = 0; i <= n; i++) {
        const j = ho + (i % n) * 3
        v[i * 3] = hip.x + (bin[j] / 32767) * hip.y
        v[i * 3 + 1] = hip.y + (bin[j + 1] / 32767) * hip.y
        v[i * 3 + 2] = hip.z + (bin[j + 2] / 32767) * hip.y
      }
      return new THREE.AnimationClip(c.name, n / hd.fps, [...tracks, new THREE.VectorKeyframeTrack('Hips.position', times as unknown as number[], v as unknown as number[])])
    })
  }
  return clips
}

let tabletTex: THREE.CanvasTexture | null = null
function tablet() {
  if (!tabletTex) {
    const c = document.createElement('canvas')
    c.width = 256; c.height = 180
    const x = c.getContext('2d')!
    x.fillStyle = '#10151a'; x.fillRect(0, 0, 256, 180)
    x.strokeStyle = '#cfd8dc'; x.lineWidth = 1.5
    for (let i = 0; i < 7; i++) x.strokeRect(60, 20 + i * 20, 110, 20)
    x.strokeStyle = '#ff5a1f'; x.beginPath(); x.moveTo(60, 160); x.lineTo(170, 20); x.moveTo(190, 20); x.lineTo(190, 160); x.stroke()
    tabletTex = new THREE.CanvasTexture(c)
    tabletTex.colorSpace = THREE.SRGBColorSpace
  }
  const g = new THREE.Group()
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.012, 0.19), mats.black())
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.17).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffffff, emissiveMap: tabletTex, emissiveIntensity: 0.55, roughness: 0.2 }))
  scr.position.y = 0.0065
  body.castShadow = true
  g.add(body, scr)
  return g
}
function hammer() {
  const g = new THREE.Group()
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.33, 10), mats.timber())
  h.position.y = 0.09
  const s = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.12), mats.steel())
  s.position.y = 0.25
  g.add(h, s)
  g.traverse((o) => { o.castShadow = true })
  return g
}
function drill() {
  const g = new THREE.Group()
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = true; g.add(k) }
  add(new THREE.CylinderGeometry(0.032, 0.036, 0.17, 14), mats.orange(), 0, 0.07, 0)
  add(new THREE.CylinderGeometry(0.014, 0.02, 0.06, 12), mats.black(), 0, 0.18, 0)
  add(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 6), mats.steel(), 0, 0.25, 0)
  add(new THREE.BoxGeometry(0.036, 0.05, 0.13), mats.black(), 0, 0.03, 0.08)
  add(new THREE.BoxGeometry(0.06, 0.085, 0.05), mats.black(), 0, 0.03, 0.16)
  return g
}

const _a = new THREE.Vector3()
const _b = new THREE.Vector3()
const _q = new THREE.Quaternion()
const _m = new THREE.Matrix4()

export class Worker {
  root = new THREE.Group()
  private body: THREE.Object3D
  private mixer: THREE.AnimationMixer
  private actions = new Map<string, THREE.AnimationAction>()
  private current = ''
  private hands: THREE.Object3D[] = []
  private props: Record<string, THREE.Object3D> = {}
  private hip = new THREE.Vector3()
  private mats: THREE.MeshStandardMaterial[] = []

  constructor(who: Person, private phase = 0) {
    this.body = clone(model(`workers/${who}.glb`))
    this.root.add(this.body)
    this.body.traverse((o) => {
      const m = o as THREE.SkinnedMesh
      if (m.isMesh) {
        m.castShadow = m.receiveShadow = true
        m.frustumCulled = false
        const mt = (m.material as THREE.MeshStandardMaterial).clone()
        mt.metalness = 0
        mt.metalnessMap = null
        mt.roughness = Math.max(0.72, mt.roughness)
        // a textura original é "lavada": recupera densidade de cor sem repintar
        mt.color.setScalar(who === 'foreman' ? 0.8 : 0.86)
        mt.onBeforeCompile = (s) => {
          s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, 1.12); diffuseColor.rgb = max(c * mix(.62, 1.06, smoothstep(0., .75, l)), 0.); }')
        }
        mt.customProgramCacheKey = () => 'worker'
        m.material = mt
        this.mats.push(mt)
      }
    })
    this.hip.copy(this.body.getObjectByName('Hips')!.position)
    this.hands = [this.body.getObjectByName('LeftHand')!, this.body.getObjectByName('RightHand')!]
    this.mixer = new THREE.AnimationMixer(this.body)
  }

  /** opacidade por retícula: usada no efeito de time-lapse do interior */
  fade(a: number) {
    this.root.visible = a > 0.02
    for (const m of this.mats) {
      const h = a < 0.98
      if (m.alphaHash !== h) { m.alphaHash = h; m.needsUpdate = true }
      m.opacity = a
    }
  }

  play(name: ClipName) {
    if (this.current === name) return
    let act = this.actions.get(name)
    if (!act) {
      act = this.mixer.clipAction(library().get(name)!(this.hip))
      this.actions.set(name, act)
    }
    act.reset().play()
    this.actions.get(this.current)?.stop()
    this.current = name
    const want = name === 'inspect' ? 'tablet' : name === 'hammer' ? 'hammer' : name === 'overhead' || name === 'kneel' ? 'drill' : ''
    if (want && !this.props[want]) {
      this.props[want] = want === 'tablet' ? tablet() : want === 'hammer' ? hammer() : drill()
      this.root.add(this.props[want])
    }
    for (const k in this.props) this.props[k].visible = k === want
  }

  at(x: number, y: number, z: number, yaw = 0) {
    this.root.position.set(x, y, z)
    this.root.rotation.y = yaw
    return this
  }

  /** anda numa linha com passo sincronizado à distância percorrida, sem deslizar */
  walkAlong(a: THREE.Vector3, b: THREE.Vector3, dist: number) {
    this.play('walk')
    const len = a.distanceTo(b)
    const d = ((dist % (2 * len)) + 2 * len) % (2 * len)
    const go = d < len
    this.root.position.lerpVectors(a, b, go ? d / len : 2 - d / len)
    this.root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + (go ? 0 : Math.PI)
    this.set(d / WALK_SPEED)
  }

  set(time: number) {
    const act = this.actions.get(this.current)
    if (!act) return
    act.time = (((time + this.phase) % act.getClip().duration) + act.getClip().duration) % act.getClip().duration
    this.mixer.update(0)
    this.attach()
  }

  private attach() {
    const c = this.current
    if (c === 'walk' || c === 'survey' || c === 'direct') return
    this.root.updateWorldMatrix(true, true)
    const inv = _m.copy(this.root.matrixWorld).invert()
    const palm = (h: THREE.Object3D, k: number, out: THREE.Vector3) => out.set(0, 1, 0).transformDirection(h.matrixWorld).multiplyScalar(k * this.root.scale.x).add(new THREE.Vector3().setFromMatrixPosition(h.matrixWorld)).applyMatrix4(inv)
    if (c === 'inspect') {
      const t = this.props.tablet
      palm(this.hands[0], 0.11, _a)
      t.position.copy(_a).add(_b.set(-0.05, 0.045, 0.05))
      t.rotation.set(0.62, 0.12, 0)
    } else if (c === 'hammer') {
      const t = this.props.hammer
      const h = this.hands[0]
      palm(h, 0.085, _a)
      t.position.copy(_a)
      h.getWorldQuaternion(_q)
      this.root.getWorldQuaternion(t.quaternion).invert().multiply(_q)
      t.rotateX(1.25)
    } else {
      const t = this.props.drill
      palm(this.hands[1], 0.1, _a)
      t.position.copy(_a)
      if (c === 'overhead') t.rotation.set(0.1, Math.PI, 0)
      else t.rotation.set(Math.PI * 0.86, 0, 0)
    }
  }
}
