import * as THREE from 'three'
import { hdri, model, texture } from '../assets'
import { mats, worldUV } from '../materials'
import { boxGeo, cylGeo, iBeam, instances, mat4, shadows } from '../parts/kit'
import { lerp, outCubic, seg, smooth, sseg, track } from '../../lib/math'
import { fitFov, type Frame, type SceneModule } from '../scene'

/** Prancha técnica 3D: radier armado e ligação viga–pilar, montados pela rolagem. */
export class NodeScene implements SceneModule {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(24, 1.6, 0.05, 200)
  exposure = 1
  toneMapping = THREE.NeutralToneMapping
  private raft = new THREE.Group()
  private node = new THREE.Group()
  private slab: THREE.Mesh | null = null
  private stubs: THREE.Object3D | null = null
  private parts: { o: THREE.Object3D; from: THREE.Vector3; a: number; b: number; spin?: number }[] = []
  private edges: THREE.LineBasicMaterial

  constructor(_: THREE.WebGLRenderer) {
    const s = this.scene
    s.environment = hdri('studio')
    s.environmentIntensity = 0.5
    const k = new THREE.DirectionalLight(0xffffff, 2.4); k.position.set(5, 8, 6)
    const r = new THREE.DirectionalLight(0xff8a55, 1.6); r.position.set(-6, 3, -5)
    s.add(k, r, this.raft, this.node)
    this.edges = new THREE.LineBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.9 })

    const m = model('structures/raft-foundation.glb').clone(true)
    m.traverse((o) => {
      const x = o as THREE.Mesh
      if (!x.isMesh) return
      if (/Raft.slab/i.test(x.name)) {
        x.material = worldUV(new THREE.MeshStandardMaterial({ color: 0xffffff, map: texture('concrete_c'), roughness: 0.9, transparent: true, opacity: 1, side: THREE.DoubleSide }), 3)
        this.slab = x
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(x.geometry, 30), this.edges)
        x.parent!.add(e); e.position.copy(x.position)
      } else if (/stub/i.test(x.name)) { x.material = mats.concrete(); this.stubs = x } else x.material = mats.rebar()
    })
    m.position.y = -0.6
    this.raft.add(m)

    const N = this.node
    const paint = new THREE.MeshStandardMaterial({ color: 0xc9ccce, metalness: 0.75, roughness: 0.42, roughnessMap: texture('concrete_r') })
    worldUV(paint, 1.4)
    const org = new THREE.MeshStandardMaterial({ color: 0xee4a02, metalness: 0, roughness: 0.75, envMapIntensity: 0.5 })
    const add = (o: THREE.Object3D, from: [number, number, number], a: number, b: number, spin?: number) => { shadows(o); this.parts.push({ o, from: new THREE.Vector3(...from), a, b, spin }); o.userData.home = o.position.clone(); N.add(o) }
    const col = new THREE.Mesh(iBeam(3.4, 0.42, 0.4, 0.024, 0.036).rotateX(Math.PI / 2), paint)
    add(col, [0, 0, 0], 0, 0.001)
    const b1 = new THREE.Mesh(iBeam(2.2, 0.46, 0.22, 0.016, 0.026), org); b1.position.set(0, 0, 0.21 + 0.03 + 1.1)
    add(b1, [0, 0, 2.2], 0.12, 0.5)
    const b2 = new THREE.Mesh(iBeam(2.0, 0.36, 0.18, 0.014, 0.022).rotateY(Math.PI / 2), paint); b2.position.set(0.05 + 1.05, 0.05, 0)
    add(b2, [2.2, 0, 0], 0.2, 0.55)
    const ep = new THREE.Mesh(boxGeo(0.24, 0.64, 0.028), mats.graphite()); ep.position.set(0, 0, 0.21 + 0.014)
    add(ep, [0, 0, 1.0], 0.12, 0.44)
    for (const y of [0.217, -0.217]) { const st = new THREE.Mesh(boxGeo(0.35, 0.02, 0.33), mats.graphite()); st.position.set(0, y, 0); add(st, [-0.9, 0, 0], 0.3, 0.56) }
    const fp = new THREE.Mesh(boxGeo(0.2, 0.3, 0.014), mats.graphite()); fp.position.set(0.12, 0.05, 0.016)
    add(fp, [0.8, 0, 0.5], 0.34, 0.6)
    const bolt = [cylGeo(0.022, 0.03, 0, 0, 0.03, 6, 'z'), cylGeo(0.013, 0.12, 0, 0, -0.02, 10, 'z'), cylGeo(0.024, 0.006, 0, 0, 0.012, 16, 'z')]
    const place: THREE.Matrix4[] = []
    for (const y of [-0.27, -0.16, 0.16, 0.27]) for (const x of [-0.075, 0.075]) place.push(mat4(x, y, 0.21 + 0.036))
    bolt.forEach((g) => { const i = instances(g, mats.steel(), place); add(i, [0, 0, 1.3], 0.52, 0.78, 9) })
    const pl2: THREE.Matrix4[] = []
    for (const y of [-0.05, 0.05, 0.15]) pl2.push(mat4(0.15, y, 0.03, 0, 0.8))
    bolt.forEach((g) => { const i = instances(g, mats.steel(), pl2); add(i, [0, 0, 0.9], 0.58, 0.82, 9) })
    N.rotation.y = -0.65
  }

  update({ p, time, aspect }: Frame) {
    const first = p < 0.5
    this.raft.visible = first
    this.node.visible = !first
    if (first) {
      const t = p / 0.5
      this.raft.rotation.y = 0.55 + t * 0.7 + Math.sin(time * 0.2) * 0.02
      if (this.slab) { const mt = this.slab.material as THREE.MeshStandardMaterial; mt.opacity = lerp(0.96, 0.1, sseg(t, 0.3, 0.62)); mt.depthWrite = mt.opacity > 0.9 }
      if (this.stubs) this.stubs.position.y = (1 - outCubic(seg(t, 0.02, 0.3))) * 1.6
      const c = track(t, [[0, 0, 6.5, 14, 0, -0.1, 0, 30], [1, 0, 4.2, 12.5, 0, -0.1, 0, 30]])
      this.cam(c, aspect)
    } else {
      const t = (p - 0.5) / 0.5
      for (const q of this.parts) {
        const k = smooth(seg(t, q.a, q.b))
        q.o.position.copy(q.o.userData.home as THREE.Vector3).addScaledVector(q.from, 1 - k)
      }
      this.node.rotation.y = -0.95 + t * 0.75 + Math.sin(time * 0.2) * 0.02
      this.cam(track(t, [[0, 0, 2.6, 10.5, 0.5, 0, 0, 24], [0.75, 0, 1.3, 6.6, 0.25, 0, 0, 24], [1, 0, 1.2, 6.2, 0.25, 0, 0, 24]]), aspect)
    }
  }
  private cam(c: number[], aspect: number) {
    this.camera.position.set(c[0], c[1], c[2]); this.camera.lookAt(c[3], c[4], c[5]); this.camera.aspect = aspect
    this.camera.fov = fitFov(c[6], aspect, 1.25, 0.9)
  }
}
