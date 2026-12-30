import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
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

async function parse(path: string, buf: ArrayBuffer): Promise<unknown> {
  if (path.endsWith('.glb')) return gltf.parseAsync(buf, '')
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
    const bmp = await createImageBitmap(new Blob([buf], { type: 'image/webp' }), { imageOrientation: 'flipY', premultiplyAlpha: 'none' })
    const t = new THREE.Texture(bmp)
    t.flipY = false
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 8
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
