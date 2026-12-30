import { file } from '../base'

export type Tier = 'high' | 'lite' | 'none'
export type Quality = {
  tier: Tier
  maxDpr: number
  msaa: number
  shadow: number
  sparks: number
  assets: { arm: string; skin: string; normal: string; orm: string; plate: (id: string) => string }
}

function hasWebGL2() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return false
    const ok = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float')
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return ok
  } catch {
    return false
  }
}

export function detectQuality(): Quality {
  const forced = new URLSearchParams(location.search).get('quality') as Tier | null
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const small = matchMedia('(max-width: 820px)').matches
  const touch = matchMedia('(pointer: coarse)').matches
  const weak = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4 || !!nav.connection?.saveData
  const tier: Tier = forced ?? (!hasWebGL2() ? 'none' : small || touch || weak ? 'lite' : 'high')
  const t = file('textures/'), m = file('models/'), w = file('worlds/')
  return tier === 'high'
    ? { tier, maxDpr: 2, msaa: 4, shadow: 2048, sparks: 150, assets: { arm: m + 'arm.glb', skin: t + 'skin-color.webp', normal: t + 'skin-normal.webp', orm: t + 'skin-orm.webp', plate: (id) => `${w}${id}.webp` } }
    : { tier, maxDpr: 1.75, msaa: 4, shadow: 1024, sparks: 70, assets: { arm: m + 'arm-lite.glb', skin: t + 'skin-color-2k.webp', normal: t + 'skin-normal-2k.webp', orm: t + 'skin-orm-1k.webp', plate: (id) => `${w}${id}-m.webp` } }
}
