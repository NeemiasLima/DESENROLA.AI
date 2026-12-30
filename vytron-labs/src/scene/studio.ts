import {
  BackSide, BoxGeometry, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, RepeatWrapping,
  RGBAFormat, Scene, type Texture, type WebGLRenderer,
} from 'three'

type Panel = { at: [number, number, number]; size: [number, number]; color: string; power: number }

/** Light tent: softboxes in a black room, prefiltered into an environment map. No HDRI download needed. */
export function lightTent(gl: WebGLRenderer, panels: Panel[], ambient = 0.004): Texture {
  const s = new Scene()
  const room = new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: new Color(ambient, ambient, ambient * 1.25), side: BackSide }))
  s.add(room)
  for (const p of panels) {
    const c = new Color(p.color).multiplyScalar(p.power)
    const m = new Mesh(new PlaneGeometry(...p.size), new MeshBasicMaterial({ color: c, side: 2 }))
    m.position.set(...p.at)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  const pm = new PMREMGenerator(gl)
  const rt = pm.fromScene(s, 0.012)
  pm.dispose()
  s.traverse((o) => {
    const m = o as Mesh
    if (m.isMesh) { m.geometry.dispose(); (m.material as MeshBasicMaterial).dispose() }
  })
  return rt.texture
}

/** Fine tileable grain as a normal map: bead-blasted aluminium, moulded plastic. */
export function grainNormal(size = 256, strength = 1, seed = 3): DataTexture {
  let a = seed * 7919
  const rnd = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296)
  let h = Float32Array.from({ length: size * size }, rnd)
  const at = (x: number, y: number) => ((y + size) % size) * size + ((x + size) % size)
  const soft = new Float32Array(h.length)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) v += h[at(x + i, y + j)] * (i && j ? 1 : i || j ? 2 : 4)
    soft[at(x, y)] = v / 16
  }
  h = soft
  const d = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = (h[at(x - 1, y)] - h[at(x + 1, y)]) * strength, ny = (h[at(x, y - 1)] - h[at(x, y + 1)]) * strength
    const l = 1 / Math.hypot(nx, ny, 1), i = at(x, y) * 4
    d[i] = (nx * l * 0.5 + 0.5) * 255; d[i + 1] = (ny * l * 0.5 + 0.5) * 255; d[i + 2] = (l * 0.5 + 0.5) * 255; d[i + 3] = 255
  }
  const t = new DataTexture(d, size, size, RGBAFormat)
  t.wrapS = t.wrapT = RepeatWrapping
  t.magFilter = LinearFilter
  t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}
