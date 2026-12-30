export type Tier = 'high' | 'medium' | 'low'

export interface Quality {
  tier: Tier
  dpr: number
  shadow: number
  trees: number
  city: number
}

const detect = (): Tier => {
  const q = new URLSearchParams(location.search).get('q')
  if (q === 'high' || q === 'medium' || q === 'low') return q
  const coarse = matchMedia('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency || 4
  const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8
  if (coarse && (innerWidth < 900 || cores <= 6 || mem <= 4)) return 'low'
  if (coarse || cores <= 6 || mem <= 4) return 'medium'
  return 'high'
}

const PRESETS: Record<Tier, Quality> = {
  high: { tier: 'high', dpr: 1.75, shadow: 4096, trees: 46, city: 90 },
  medium: { tier: 'medium', dpr: 1.4, shadow: 2048, trees: 34, city: 60 },
  low: { tier: 'low', dpr: 1.25, shadow: 1024, trees: 18, city: 36 },
}

export const quality = PRESETS[detect()]
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

export const hasWebGL = (() => {
  if (new URLSearchParams(location.search).has('nogl')) return false
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
})()
