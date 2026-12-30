import * as THREE from 'three'
import { model, texture } from '../assets'
import { mats, worldUV } from '../materials'
import { box, boxGeo, cylGeo, merged, shadows } from '../parts/kit'
import { Crane } from '../parts/machines'
import { boardStack, toolbox } from '../parts/furniture'
import { Sky } from '../sky'
import { Worker } from '../workers'
import { quality } from '../../lib/quality'
import { track } from '../../lib/math'
import { fitFov, type Frame, type SceneModule } from '../scene'

/** Equipe no canteiro da estrutura de concreto fornecida, em luz de fim de tarde. */
export class Crew implements SceneModule {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 1600)
  exposure = 1
  private sky: Sky
  private w: Worker[]
  private crane = new Crane()
  private hoist: THREE.Object3D

  constructor(gl: THREE.WebGLRenderer) {
    const s = this.scene
    this.sky = new Sky(s, gl, Math.min(2048, quality.shadow))
    const g = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), worldUV(new THREE.MeshStandardMaterial({ map: texture('soil_c'), normalMap: texture('soil_n'), roughness: 1, color: 0xe8dac6 }), 9))
    g.receiveShadow = true
    s.add(g)
    const f = shadows(model('buildings/concrete-frame.glb').clone(true))
    f.position.set(-9, 0.16, -17); f.rotation.y = 0.32
    s.add(f)
    this.hoist = f.getObjectByName('hoist_cage')!
    this.crane.root.position.set(17, 0, -34)
    s.add(this.crane.root)
    // piso de concreto onde a equipe se reúne
    s.add(box(16, 0.16, 7, mats.slab(), 1.5, 0.02, 0.6))
    const st = boardStack(16); st.position.set(-3.9, 0.1, -1.2); st.rotation.y = 0.3
    const tb = toolbox(); tb.position.set(1.35, 0.1, 1.05); tb.rotation.y = -0.5
    const ib = shadows(model('structures/steel-beams.glb').clone(true)); ib.position.set(6.4, 0.1, -1.6); ib.rotation.y = 1.2; ib.scale.setScalar(1.3)
    const tbl = new THREE.Group()
    tbl.add(box(1.9, 0.05, 0.95, mats.ply(), 0, 0.86, 0), merged([[-0.75, 0.35], [0.75, 0.35], [-0.75, -0.35], [0.75, -0.35]].map(([x, z]) => cylGeo(0.022, 0.86, x, 0.43, z)).concat([boxGeo(1.6, 0.03, 0.03, 0, 0.3, 0.35), boxGeo(1.6, 0.03, 0.03, 0, 0.3, -0.35)]), mats.galv()))
    const c = document.createElement('canvas'); c.width = 700; c.height = 480
    const x = c.getContext('2d')!; x.fillStyle = '#f4f4ef'; x.fillRect(0, 0, 700, 480); x.strokeStyle = '#1d2a38'; x.lineWidth = 2
    for (let i = 0; i < 6; i++) { x.strokeRect(60 + i * 95, 90, 95, 120); x.strokeRect(60 + i * 95, 210, 95, 120) }
    x.strokeStyle = '#ff5a1f'; x.beginPath(); x.moveTo(60, 370); x.lineTo(630, 370); x.moveTo(60, 355); x.lineTo(60, 385); x.moveTo(630, 355); x.lineTo(630, 385); x.stroke()
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.79).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); pl.position.y = 0.888; pl.receiveShadow = true
    tbl.add(pl)
    tbl.position.set(2.45, 0.1, -0.35); tbl.rotation.y = -0.25
    s.add(st, tb, ib, tbl)
    this.w = (['engineer', 'foreman', 'operator', 'operator', 'engineer'] as const).map((n, i) => { const k = new Worker(n, i * 1.9); s.add(k.root); return k })
  }

  update({ p, time, aspect }: Frame) {
    const [a, b, c, d, e] = this.w
    a.play('inspect'); a.at(0.25, 0.1, 0.55, 0.16); a.set(time)
    b.play('direct'); b.at(-1.15, 0.1, -0.35, 0.3); b.set(time)
    c.play('survey'); c.at(1.35, 0.1, -0.75, -0.25); c.set(time)
    d.play('hammer'); d.at(-4.35, 0.1, -3.2, 2.6); d.set(time)
    e.walkAlong(new THREE.Vector3(9.5, 0, -7.5), new THREE.Vector3(-5, 0, -6.4), time * 1.48)
    this.crane.pose(3, -2.5 + Math.sin(time * 0.05) * 0.3, 26, 24)
    this.hoist.position.y = 0.3 + (0.5 - 0.5 * Math.cos(time * 0.16)) * 13.5
    const c0 = track(p, [[0, 3.6, 0.75, 7.4, -0.3, 2.35, -0.6, 32], [0.5, 1.3, 1.2, 6.2, -0.2, 2.2, -0.5, 32], [1, -2.2, 1.5, 7.2, -0.2, 2.35, -1.6, 33]])
    this.camera.position.set(c0[0], c0[1], c0[2]); this.camera.lookAt(c0[3], c0[4], c0[5])
    this.camera.aspect = aspect
    this.camera.fov = fitFov(c0[6], aspect, 16 / 9, 0.3)
    this.sky.set(1.86, new THREE.Vector3(0, 1, -2), 20, time)
    this.exposure = this.sky.exposure
    ;(this.scene.fog as THREE.Fog).near = 40; (this.scene.fog as THREE.Fog).far = 420
  }
}
