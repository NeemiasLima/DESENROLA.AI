import * as THREE from 'three'

export interface Frame { p: number; time: number; dt: number; aspect: number; gl: THREE.WebGLRenderer; intro?: number }
export interface SceneModule {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  exposure: number
  toneMapping?: THREE.ToneMapping
  /** pontos do progresso usados no aquecimento (cada um cobre uma variação de luz ou material) */
  stops?: number[]
  sky?: { warm(): (() => void)[] }
  update(f: Frame): void
}

/** Em telas estreitas afasta a câmera para manter a composição horizontal. */
export function fitFov(base: number, aspect: number, ref = 16 / 9, keep = 1) {
  if (aspect >= ref) return base
  const h = Math.tan(THREE.MathUtils.degToRad(base) / 2)
  const k = 1 + (ref / aspect - 1) * keep
  return THREE.MathUtils.radToDeg(2 * Math.atan(h * k))
}
