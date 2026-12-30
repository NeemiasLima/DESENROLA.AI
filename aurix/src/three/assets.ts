import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { quality } from '../lib/quality'
import { GROUPS, received, SIZES, type Group } from '../lib/progress'

const BASE = import.meta.env.BASE_URL + 'assets/'

const manager = new THREE.LoadingManager()
const gltf = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder)
let ktx2: KTX2Loader | null = null

export function initLoaders(gl: THREE.WebGLRenderer) {
  if (ktx2) return
  ktx2 = new KTX2Loader(manager).setTranscoderPath(import.meta.env.BASE_URL + 'basis/').detectSupport(gl)
  gltf.setKTX2Loader(ktx2)
}

const store = new Map<string, unknown>()
const groupPromises = new Map<Group, Promise<void>>()

async function bytes(path: string): Promise<ArrayBuffer> {
  const res = await fetch(BASE + path)
  if (!res.ok || !res.body) throw new Error(`Falha ao carregar ${path} (${res.status})`)
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let n = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    n += value.length
    received.set(path, n)
  }
  const out = new Uint8Array(n)
  let o = 0
  for (const c of chunks) { out.set(c, o); o += c.length }
  return out.buffer
}

async function shrink(b: ImageBitmap, max: number) {
  const k = max / Math.max(b.width, b.height)
  if (k >= 1) return b
  const r = await createImageBitmap(b, { resizeWidth: Math.round(b.width * k), resizeHeight: Math.round(b.height * k), resizeQuality: 'high', premultiplyAlpha: 'none' })
  b.close()
  return r
}
/** Celular: só atlas sem compressão acima de 1024 (prédios vistos de longe) são reduzidos. Leve: metade de tudo. */
async function fit(root: THREE.Object3D) {
  const weak = quality.tier === 'low'
  if (!weak && quality.tier !== 'mobile') return
  const seen = new Set<unknown>()
  const work: Promise<void>[] = []
  root.traverse((o) => [(o as THREE.Mesh).material ?? []].flat().forEach((m) => Object.values(m as object).forEach((v) => {
    const t = v as THREE.Texture
    if (!t?.isTexture || seen.has(t.source)) return
    seen.add(t.source)
    const c = t as THREE.CompressedTexture
    if (weak && c.isCompressedTexture && c.mipmaps && c.mipmaps.length > 3 && c.mipmaps[0].width > 512) { c.mipmaps = c.mipmaps.slice(1); c.image = { width: c.mipmaps[0].width, height: c.mipmaps[0].height } as never; c.needsUpdate = true }
    else if (t.image instanceof ImageBitmap && (weak || t.image.width > 1024)) work.push(shrink(t.image, Math.max(512, t.image.width / 2)).then((b) => { t.image = b; t.needsUpdate = true }))
  })))
  await Promise.all(work)
}

async function parse(path: string, buf: ArrayBuffer): Promise<unknown> {
  if (path.endsWith('.glb')) { const g = await gltf.parseAsync(buf, ''); if (!path.includes('semi') || quality.tier === 'low') await fit(g.scene); return g }
  if (path.endsWith('.json')) return JSON.parse(new TextDecoder().decode(buf))
  if (path.endsWith('.exr')) {
    const d = new EXRLoader().parse(buf) as unknown as { data: Uint16Array; width: number; height: number; format: THREE.PixelFormat; type: THREE.TextureDataType }
    const t = new THREE.DataTexture(d.data, d.width, d.height, d.format, d.type)
    t.mapping = THREE.EquirectangularReflectionMapping
    t.colorSpace = THREE.LinearSRGBColorSpace
    t.minFilter = t.magFilter = THREE.LinearFilter
    t.flipY = false
    t.needsUpdate = true
    return t
  }
  if (path.endsWith('.webp')) {
    let bmp = await createImageBitmap(new Blob([buf], { type: 'image/webp' }), { imageOrientation: 'flipY', premultiplyAlpha: 'none' })
    bmp = await shrink(bmp, quality.tex)
    const t = new THREE.Texture(bmp)
    t.flipY = false
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = quality.tier === 'low' ? 2 : 8
    if (path.endsWith('_c.webp') || path.endsWith('leaves.webp')) t.colorSpace = THREE.SRGBColorSpace
    t.needsUpdate = true
    return t
  }
  return buf
}

async function loadOne(path: string, tries = 2): Promise<void> {
  if (store.has(path)) return
  try {
    const v = await parse(path, await bytes(path))
    store.set(path, v)
    received.set(path, SIZES[path] ?? 1)
  } catch (e) {
    if (tries > 0) {
      await new Promise((r) => setTimeout(r, 700))
      return loadOne(path, tries - 1)
    }
    throw e
  }
}

export function loadGroup(g: Group): Promise<void> {
  let p = groupPromises.get(g)
  if (!p) {
    p = Promise.all(GROUPS[g].map((f) => loadOne(f))).then(() => undefined)
    p.catch(() => groupPromises.delete(g))
    groupPromises.set(g, p)
  }
  return p
}

export function model(path: string): THREE.Group {
  const g = store.get(path) as { scene: THREE.Group } | undefined
  if (!g) throw new Error(`Modelo não carregado: ${path}`)
  return g.scene
}
export const texture = (name: string) => store.get(`textures/${name}.webp`) as THREE.Texture
export const hdri = (name: string) => store.get(`environments/${name}.exr`) as THREE.DataTexture
export const raw = <T,>(path: string) => store.get(path) as T
