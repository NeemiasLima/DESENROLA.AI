import * as THREE from 'three'
import { texture } from './assets'

type Patchable = THREE.MeshStandardMaterial

/**
 * Projeção em caixa por coordenadas de mundo: qualquer peça, instanciada ou escalada,
 * recebe a textura em escala real, sem esticar.
 */
export function worldUV<T extends Patchable>(m: T, metersPerTile: number, rotate = false): T {
  const prev = m.onBeforeCompile
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r)
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      /* glsl */ `#include <uv_vertex>
      {
        vec4 wq = vec4(position, 1.0);
        vec3 wn = normal;
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
          wn = mat3(instanceMatrix) * (wn / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));
        #endif
        wq = modelMatrix * wq;
        wn = abs(mat3(modelMatrix) * wn);
        vec2 q = wn.y > wn.x && wn.y > wn.z ? wq.xz : (wn.x > wn.z ? wq.zy : wq.xy);
        ${rotate ? 'q = q.yx;' : ''}
        q *= ${(1 / metersPerTile).toFixed(5)};
        #ifdef USE_MAP
          vMapUv = q;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv = q;
        #endif
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv = q;
        #endif
      }`,
    )
  }
  m.customProgramCacheKey = () => `wuv${metersPerTile}${rotate}`
  return m
}

const cache = new Map<string, THREE.Material>()
function once<T extends THREE.Material>(k: string, f: () => T): T {
  let m = cache.get(k) as T | undefined
  if (!m) cache.set(k, (m = f()))
  return m
}

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p)

export const mats = {
  concrete: () => once('concrete', () => worldUV(std({ map: texture('concrete_c'), normalMap: texture('concrete_n'), roughnessMap: texture('concrete_r'), roughness: 1, normalScale: new THREE.Vector2(0.9, 0.9) }), 3.2)),
  concreteDark: () => once('concreteDark', () => worldUV(std({ color: 0x6d6e70, map: texture('concrete_c'), normalMap: texture('concrete_n'), roughnessMap: texture('concrete_r'), roughness: 0.95 }), 4.5)),
  slab: () => once('slab', () => worldUV(std({ map: texture('slab_c'), normalMap: texture('slab_n'), roughnessMap: texture('slab_r'), roughness: 1, normalScale: new THREE.Vector2(0.6, 0.6) }), 5.5)),
  ply: () => once('ply', () => worldUV(std({ map: texture('ply_c'), roughness: 0.78 }), 2.4)),
  timber: () => once('timber', () => worldUV(std({ color: 0xc9a878, map: texture('oak_c'), roughness: 0.82 }), 1.6)),
  steel: () => once('steel', () => std({ color: 0x8c9095, metalness: 0.85, roughness: 0.42 })),
  galv: () => once('galv', () => worldUV(std({ color: 0xb9bec3, metalness: 0.8, roughness: 0.5, roughnessMap: texture('concrete_r') }), 1.2)),
  graphite: () => once('graphite', () => std({ color: 0x1b1d20, metalness: 0.35, roughness: 0.5 })),
  black: () => once('black', () => std({ color: 0x0b0c0d, metalness: 0.2, roughness: 0.55 })),
  orange: () => once('orange', () => std({ color: 0xff4a10, metalness: 0.12, roughness: 0.46 })),
  orangeDark: () => once('orangeDark', () => std({ color: 0xc23a0c, metalness: 0.2, roughness: 0.55 })),
  white: () => once('white', () => std({ color: 0xe9e9e4, roughness: 0.6 })),
  rebar: () => once('rebar', () => std({ color: 0x6e3d26, metalness: 0.55, roughness: 0.7 })),
  rubber: () => once('rubber', () => std({ color: 0x121213, roughness: 0.92 })),
  glass: () => once('glass', () => new THREE.MeshPhysicalMaterial({ color: 0xa9c0c9, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.16, envMapIntensity: 1.6, specularIntensity: 1, depthWrite: false })),
  alu: () => once('alu', () => std({ color: 0x24262a, metalness: 0.7, roughness: 0.38 })),
}

/**
 * Repinta a frota: troca o amarelo de fábrica pelas cores AURIX no shader,
 * preservando sujeira, desgaste e sombreamento da textura original.
 */
export function livery(root: THREE.Object3D, paint: THREE.ColorRepresentation, opts: { rough?: number; tint?: Record<string, THREE.ColorRepresentation>; all?: boolean } = {}) {
  const c = new THREE.Color(paint)
  const done = new Map<THREE.Material, THREE.Material>()
  root.traverse((o) => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    m.castShadow = m.receiveShadow = true
    const conv = (src: THREE.Material) => {
      const hit = done.get(src)
      if (hit) return hit
      const mat = src.clone() as THREE.MeshStandardMaterial
      done.set(src, mat)
      if ('transmission' in mat && (mat as THREE.MeshPhysicalMaterial).transmission > 0) {
        const p = mat as THREE.MeshPhysicalMaterial
        p.transmission = 0
        p.transparent = true
        p.opacity = 0.55
        p.color.set(0x101518)
        p.roughness = 0.06
        p.envMapIntensity = 1.5
      }
      if (mat.name === 'rim') mat.color.setHex(0xc9cbc9)
      if (/body0/.test(mat.name)) {
        const near = findPaint(m, opts.tint)
        const col = near ? new THREE.Color(near) : c
        mat.onBeforeCompile = (s) => {
          s.uniforms.uPaint = { value: col }
          if (opts.all) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLh = (modelMatrix * vec4(position, 1.)).y;')
          s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec3 uPaint;\n${opts.all ? 'varying float vLh;\n' : ''}void main() {`).replace(
            '#include <map_fragment>',
            /* glsl */ `#include <map_fragment>
            {
              vec3 k = diffuseColor.rgb;
              float mx = max(k.r, max(k.g, k.b)), mn = min(k.r, min(k.g, k.b));
              float sat = (mx - mn) / max(mx, 1e-3);
              ${opts.all ? 'float w = smoothstep(.12, .3, mx) * step(.75, vLh);' : 'float w = smoothstep(.42, .7, sat) * smoothstep(.015, .09, mx) * smoothstep(.2, .38, k.g / max(k.r, 1e-3));'}
              diffuseColor.rgb = mix(k, uPaint * clamp(.22 + mx * 1.05, 0., 1.05), w);
            }`,
          )
        }
        mat.customProgramCacheKey = () => 'livery' + (opts.all ? 'a' : 'y')
        if (opts.rough) mat.roughness = opts.rough
      }
      return mat
    }
    if (opts.tint && findPaint(m, opts.tint)) done.clear()
    m.material = Array.isArray(m.material) ? m.material.map(conv) : conv(m.material)
    if (opts.tint && findPaint(m, opts.tint)) done.clear()
  })
}
function findPaint(o: THREE.Object3D | null, tint?: Record<string, THREE.ColorRepresentation>) {
  if (!tint) return null
  for (let n = o; n; n = n.parent) if (tint[n.name] !== undefined) return tint[n.name]
  return null
}
