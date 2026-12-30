import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  CanvasTexture, Color, Group, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, SkinnedMesh, SpotLight,
  SRGBColorSpace, TextureLoader, Vector2, Vector3, type Material,
} from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { file } from '../base'
import { PRODUCTS } from '../products'
import { createArmPose } from './armPose'
import { createFog, createMist, createSparks } from './backdrop'
import { Pipeline } from './pipeline'
import type { Quality } from './quality'
import type { Reveal } from './reveal'
import { createSkin } from './skin'
import { grainNormal, lightTent } from './studio'

/** What the interface asks of the scene. GSAP writes the numbers. */
export type SceneControls = {
  reveal: Reveal
  still: boolean
  from: number // product leaving
  to: number // product arriving
  swap: number // 0..1 between them
  flash: number | null // label shown for an instant when the finger touches the tub
  burst: number // dust on landing, 0..1
  pointer: { x: number; y: number }
  redraw?: () => void
}
type Props = { quality: Quality; controls: SceneControls; onReady: () => void; onFail: () => void; active: boolean }

const CAM_Z = 5
const FOV = 24
const TUB_H = 0.2314 // metres, as modelled
const TIP = new Vector3() // fingertip in the arm's own space, measured from the rig
/** Where the tub stands on the rendered plates, as a fraction of the plate from its top left. */
const STONE = { x: 0.5, y: 0.6352 }

const gltf = (url: string) => useLoader(GLTFLoader, url, (l) => void l.setMeshoptDecoder(MeshoptDecoder))
const lerp = MathUtils.lerp
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

function useTextures(q: Quality) {
  const { gl } = useThree()
  const urls = useMemo(() => [
    q.assets.skin, q.assets.normal, q.assets.orm,
    ...PRODUCTS.map((p) => file(`textures/label-${p.id}.webp`)),
    ...PRODUCTS.map((p) => file(`textures/label-${p.id}-mr.webp`)),
    ...PRODUCTS.map((p) => q.assets.plate(p.id)),
  ], [q])
  const t = useLoader(TextureLoader, urls)
  return useMemo(() => {
    t.forEach((x, i) => {
      x.flipY = i >= 11 // plates are plain images, everything else follows glTF
      x.anisotropy = Math.min(12, gl.capabilities.getMaxAnisotropy())
      if (i === 0 || (i >= 3 && i < 7) || i >= 11) x.colorSpace = SRGBColorSpace
      x.needsUpdate = true
    })
    return { skin: t[0], normal: t[1], orm: t[2], label: t.slice(3, 7), mr: t.slice(7, 11), plate: t.slice(11) }
  }, [t, gl])
}

function World({ quality, controls, onReady }: Pick<Props, 'quality' | 'controls' | 'onReady'>) {
  const { gl, size, viewport, invalidate } = useThree()
  const tex = useTextures(quality)
  const armSrc = gltf(quality.assets.arm)
  const tubSrc = gltf(file('models/tub.glb'))
  const ready = useRef(false)

  const w = useMemo(() => {
    const scene = new Scene()
    const grain = grainNormal(256, 2.2)
    const tile = (x: number, y: number) => { const c = grain.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c }
    // two tall softboxes draw the vertical highlights that make a cylinder read as a cylinder
    const env = lightTent(gl, [
      { at: [-6.5, 1.5, 5.0], size: [1.3, 9], color: '#fff6ec', power: 7.5 },
      { at: [7.5, 1.0, 2.0], size: [1.0, 9], color: '#eaf1ff', power: 6.0 },
      { at: [0, 8, 1], size: [6, 2.0], color: '#ffffff', power: 2.0 },
    ], 0.010)

    // ───────── environment
    const fog = createFog()
    const back = new Mesh(new PlaneGeometry(1, 1), fog)
    back.position.z = -2.2
    back.renderOrder = -10
    scene.add(back)
    const plates = [0, 1].map((i) => {
      const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex.plate[0] }))
      m.renderOrder = -8 + i
      m.position.z = -0.6
      scene.add(m)
      return m
    })
    const mist = createMist()
    const haze = new Mesh(new PlaneGeometry(1, 1), mist)
    haze.renderOrder = 8
    scene.add(haze)
    const sparks = createSparks(quality.sparks)
    sparks.pts.renderOrder = 9
    scene.add(sparks.pts)
    const contact = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ transparent: true, depthWrite: false, map: contactShadow(), color: '#000000' }))
    contact.renderOrder = -5
    scene.add(contact)

    // ───────── tub
    const label = new MeshPhysicalMaterial({ envMap: env, map: tex.label[0], metalnessMap: tex.mr[0], roughnessMap: tex.mr[0], metalness: 1, roughness: 1, clearcoat: 0.22, clearcoatRoughness: 0.28 })
    const mats: Record<string, Material> = {
      label,
      tub: new MeshPhysicalMaterial({ envMap: env, color: '#07080a', roughness: 0.38, normalMap: tile(14, 7), normalScale: new Vector2(0.10, 0.10), clearcoat: 0.12, clearcoatRoughness: 0.35 }),
      lid: new MeshPhysicalMaterial({ envMap: env, color: '#07080a', roughness: 0.54, normalMap: tile(14, 7), normalScale: new Vector2(0.18, 0.18) }),
      ring: new MeshPhysicalMaterial({ envMap: env, color: '#aeb6c2', metalness: 1, roughness: 0.28 }),
    }
    tubSrc.scene.traverse((o) => {
      const m = o as Mesh
      if (!m.isMesh) return
      m.material = mats[(m.material as Material).name] ?? mats.tub
      m.castShadow = m.receiveShadow = true
    })
    const tub = new Group()
    tubSrc.scene.position.y = -TUB_H / 2 // pivot at the middle
    tub.add(tubSrc.scene)
    scene.add(tub)

    // ───────── arm
    const skin = createSkin({ map: tex.skin, normalMap: tex.normal, orm: tex.orm })
    skin.envMap = env
    skin.envMapIntensity = 0.22
    const meshes: SkinnedMesh[] = []
    armSrc.scene.traverse((o) => { if ((o as SkinnedMesh).isSkinnedMesh) meshes.push(o as SkinnedMesh) })
    const veil = new MeshBasicMaterial({ colorWrite: false })
    for (const m of meshes) {
      m.material = skin
      m.castShadow = m.receiveShadow = true
      m.frustumCulled = false
      m.renderOrder = 2
      // depth first, so the arm dissolves as one surface instead of showing its own back
      const pre = new SkinnedMesh(m.geometry, veil)
      pre.bind(m.skeleton, m.bindMatrix)
      pre.position.copy(m.position); pre.quaternion.copy(m.quaternion); pre.scale.copy(m.scale)
      pre.morphTargetInfluences = m.morphTargetInfluences
      pre.frustumCulled = false
      pre.renderOrder = 1
      m.parent!.add(pre)
    }
    armSrc.scene.updateMatrixWorld(true)
    let last: Object3D | undefined
    armSrc.scene.traverse((o) => { if (o.name === 'finger2_3') last = o })
    TIP.set(0, 0.0306, 0).applyMatrix4(last!.matrixWorld) // bone tail
    const arm = new Group() // pivots on the fingertip: the touch never slips while the arm grows behind it
    armSrc.scene.position.copy(TIP).negate()
    arm.add(armSrc.scene)
    scene.add(arm)

    // ───────── light
    const spot = (c: string, at: [number, number, number], to: [number, number, number], angle: number, shadow = false) => {
      const l = new SpotLight(c, 0, 0, angle, 0.9, 0) // no falloff: units stay readable at any framing
      l.position.set(...at); l.target.position.set(...to)
      if (shadow) {
        l.castShadow = true
        l.shadow.mapSize.setScalar(quality.shadow)
        l.shadow.camera.near = 0.5; l.shadow.camera.far = 9
        l.shadow.bias = -0.0008; l.shadow.normalBias = 0.004; l.shadow.radius = 4
      }
      scene.add(l, l.target)
      return l
    }
    const key = spot('#fff8f0', [-0.6, 3.2, 1.7], [-0.35, 0, 0], 0.62, true)
    const rim = spot('#ffe6cc', [-1.2, 2.6, -2.4], [-0.4, 0, 0], 0.62, true)
    const low = spot('#ffc7a0', [-0.4, -3.0, -0.9], [-0.4, 0, 0], 0.6)
    const front = spot('#fff1e6', [0.8, 0.4, 5.0], [0.2, 0, 0], 0.5)
    const left = spot('#ffffff', [-3.2, 1.2, -1.2], [0, 0, 0], 0.4)
    const right = spot('#ffffff', [3.2, 1.2, -1.2], [0, 0, 0], 0.4)
    const top = spot('#ffffff', [-0.7, 3.4, 1.6], [0, 0, 0], 0.4, true)

    return { scene, env, fog, back, plates, mist, haze, sparks, contact, label, tub, arm, skin, meshes, pose: createArmPose(armSrc.scene), key, rim, low, front, left, right, top }
  }, [gl, tex, armSrc, tubSrc, quality])

  const pipe = useMemo(() => new Pipeline(gl, quality), [gl, quality])
  useEffect(() => () => pipe.dispose(), [pipe])
  useEffect(() => () => w.env.dispose(), [w])
  useEffect(() => { controls.redraw = () => invalidate(); invalidate() }, [controls, invalidate, size, w])

  const cam = useMemo(() => new PerspectiveCamera(FOV, 1, 0.5, 14), [])
  const dpr = useRef(1)
  const load = useRef({ n: 0, t: 0, time: 0 })
  useLayoutEffect(() => { dpr.current = Math.min(viewport.dpr, quality.maxDpr) }, [viewport.dpr, quality.maxDpr])
  const palette = useMemo(() => PRODUCTS.map((p) => ({ accent: new Color(p.accent), deep: new Color(p.fog[0]), bright: new Color(p.fog[1]), spark: new Color(p.spark) })), [])
  const v = useMemo(() => ({ at: new Vector3(), par: new Vector2(), c: new Color() }), [])

  useFrame((_, dt) => {
    const r = controls.reveal, L = load.current
    L.time += Math.min(dt, 0.1)
    const t = controls.still ? 6 : L.time
    const aspect = size.width / size.height
    const H = 2 * CAM_Z * Math.tan(MathUtils.degToRad(FOV / 2)), W = H * aspect
    const tall = clamp01((1.15 - aspect) / 0.6)

    // ───────── environment, covering the frame like a CSS background anchored to the bottom
    const s = clamp01(controls.swap), a = palette[controls.from], b = palette[controls.to]
    const depth = (z: number) => (CAM_Z - z) / CAM_Z
    const plateH = Math.max(H, W / 1.7778)
    const rise = r.world
    w.plates.forEach((m, i) => {
      const d = depth(m.position.z)
      m.scale.set(plateH * 1.7778 * d * 1.02, plateH * d * 1.02, 1)
      m.position.x = v.par.x * 0.018
      m.position.y = (-(H - plateH) / 2) * -1 * d - (1 - rise) * 0.10 + v.par.y * 0.010
      const mat = m.material as MeshBasicMaterial
      mat.map = tex.plate[i ? controls.to : controls.from]
      mat.opacity = rise * (i ? s : 1)
      mat.color.setScalar(0.80)
      m.visible = mat.opacity > 0.002 && (i === 0 || s > 0)
    })
    ;(w.plates[0].material as MeshBasicMaterial).opacity = rise * (s >= 1 ? 0 : 1)
    w.back.scale.set(W * depth(-2.2) * 1.04, H * depth(-2.2) * 1.04, 1)
    const f = w.fog.uniforms
    f.t.value = t; f.k.value = rise; f.asp.value = aspect
    f.deep.value.copy(a.deep).lerp(b.deep, s); f.bright.value.copy(a.bright).lerp(b.bright, s)
    w.haze.scale.set(W * depth(0.3) * 1.04, H * depth(0.3) * 1.04, 1)
    w.haze.position.z = 0.3
    w.mist.uniforms.t.value = t; w.mist.uniforms.k.value = rise; w.mist.uniforms.asp.value = aspect
    w.mist.uniforms.tint.value.copy(f.bright.value)

    // ───────── tub: tilted on black -> up and spinning -> down on the stone
    const introH = H * lerp(0.375, 0.20, tall), homeH = plateH * lerp(0.47, 0.315, tall)
    const stoneY = H / 2 - (STONE.y * plateH + (H - plateH)) + v.par.y * 0.008
    const introX = W * lerp(0.185, 0.27, tall), introY = H * lerp(0.0, 0.03, tall)
    const lift = r.lift, drop = r.drop
    const hop = Math.sin(Math.PI * s) // product change: a short hop with one turn
    const tubH = lerp(introH, homeH, lift)
    const homeY = stoneY + homeH / 2
    const highY = homeY + H * 0.27
    const y = lerp(lerp(introY, highY, lift), homeY, drop) + hop * H * 0.10
    w.tub.position.set(lerp(introX, v.par.x * 0.014, lift), y + (1 - r.tub) * -0.03 + Math.sin(t * 1.1) * 0.006 * (1 - lift), lerp(0, 0.1, lift))
    w.tub.scale.setScalar(tubH / TUB_H)
    const wobble = Math.sin(clamp01(controls.burst) * Math.PI * 3) * (1 - clamp01(controls.burst)) * 0.018 * (r.drop >= 1 ? 1 : 0)
    w.tub.rotation.set(lerp(0.02, 0.055, lift), lerp(-0.10, 0, lift) + lift * Math.PI * 2 + s * Math.PI * 2 + v.par.x * 0.10 * drop, 0.135 * (1 - lift) + wobble)
    // the label changes while it faces away
    const shown = controls.flash ?? (s > 0.5 ? controls.to : controls.from)
    if (w.label.map !== tex.label[shown]) { w.label.map = tex.label[shown]; w.label.metalnessMap = w.label.roughnessMap = tex.mr[shown] }
    const ground = lift * (1 - clamp01((y - homeY) / (H * 0.30)))
    w.contact.position.set(w.tub.position.x, stoneY - 0.004, -0.1)
    w.contact.scale.set(homeH * 1.05, homeH * 0.15, 1)
    ;(w.contact.material as MeshBasicMaterial).opacity = 0.92 * Math.pow(ground, 1.5) * drop

    // ───────── arm: pinned by the fingertip to the left edge of the tub
    const armOn = 1 - clamp01(r.world * 1.15)
    const reachW = introX - introH * 0.29 + W / 2 // free width to the left of the tub
    const K = tall > 0.5 ? H * 0.47 : Math.max(H * 1.50, reachW / 0.655)
    w.arm.visible = armOn > 0.001 && r.travel > 0.001
    if (w.arm.visible) {
      const k = 1 - r.travel
      w.arm.position.set(introX - introH * 0.300 - reachW * 1.12 * k - 0.02 * r.world, introY + introH * 0.115 + H * 0.05 * k, 0.045)
      w.arm.rotation.set(0, 0, -0.045 + 0.05 * k)
      w.arm.scale.setScalar(K)
      const slim = 1 - r.muscle
      for (const m of w.meshes) if (m.morphTargetInfluences) m.morphTargetInfluences[0] = slim
      w.skin.normalScale.setScalar(lerp(0.75, 1.5, r.muscle))
      w.skin.transparent = armOn < 1
      w.skin.opacity = armOn
      w.pose(r, t, controls.still ? 0 : r.travel)
    }

    // ───────── light: warm and hard on black, tinted by the product once the world is there
    const intro = r.tub * (1 - r.world)
    w.key.intensity = 3.8 * intro
    w.rim.intensity = 5.4 * intro
    w.low.intensity = 0.7 * intro
    w.front.intensity = 0.28 * intro + 0.25 * r.world
    const tint = v.c.copy(a.accent).lerp(b.accent, s)
    w.left.color.copy(tint); w.right.color.copy(tint)
    w.left.intensity = 9 * r.world
    w.right.intensity = 7 * r.world
    w.top.intensity = 2.8 * r.world

    // ───────── air
    const sp = w.sparks.m.uniforms
    sp.t.value = t; sp.k.value = rise; sp.tint.value.copy(a.spark).lerp(b.spark, s)
    sp.ext.value.set(W / 2, H / 2); sp.px.value = dpr.current * (size.height / 900)
    sp.burst.value = controls.burst > 0 && controls.burst < 1 ? controls.burst : 0
    sp.base.value.set(0, stoneY)

    // ───────── camera
    if (!controls.still) {
      v.par.x += (controls.pointer.x - v.par.x) * Math.min(1, dt * 2.5)
      v.par.y += (controls.pointer.y - v.par.y) * Math.min(1, dt * 2.5)
    }
    const push = r.muscle * (1 - r.lift) * 0.10 // the frame leans in while the arm grows
    cam.position.set(push * 0.4, 0, CAM_Z - push)
    cam.aspect = aspect
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()

    if (!controls.still) {
      L.n++; L.t += dt
      if (L.n >= 45) {
        const avg = L.t / L.n
        if (avg > 1 / 38 && avg < 0.5 && dpr.current > 0.8) dpr.current = Math.max(0.8, dpr.current * 0.85)
        L.n = L.t = 0
      }
    }
    pipe.setSize(Math.round(size.width * dpr.current), Math.round(size.height * dpr.current))
    pipe.final.uniforms.time.value = controls.still ? 0 : t
    pipe.render(w.scene, cam)
    if (!ready.current) { ready.current = true; onReady() }
  }, 1)
  return null
}

function contactShadow() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(64, 64, 18, 64, 64, 64)
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  return new CanvasTexture(c)
}

export default function Stage3D({ quality, controls, onReady, onFail, active }: Props) {
  return (
    <Canvas
      dpr={[1, quality.maxDpr]}
      frameloop={controls.still ? 'demand' : active ? 'always' : 'never'}
      gl={{ antialias: false, stencil: false, depth: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.shadowMap.enabled = true
        gl.shadowMap.type = PCFShadowMap
        gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onFail() }, { once: true })
      }}
    >
      <Suspense fallback={null}>
        <World quality={quality} controls={controls} onReady={onReady} />
      </Suspense>
    </Canvas>
  )
}
