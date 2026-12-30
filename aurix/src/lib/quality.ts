export type Tier = 'high' | 'medium' | 'mobile' | 'low'

export interface Quality {
  tier: Tier
  /** teto de densidade e de pixels desenhados: o custo não cresce com o tamanho do monitor */
  dpr: number
  pixels: number
  shadow: number
  /** refaz o mapa de sombras a cada N quadros enquanto algo se move */
  shadowEvery: number
  /** maior lado das texturas de superfície */
  tex: number
  env: number
  trees: number
  city: number
}

const params = new URLSearchParams(location.search)
const probe = (() => {
  if (params.has('nogl')) return null
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return null
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return { name }
  } catch {
    return null
  }
})()
export const hasWebGL = !!probe

/** Placa dedicada ou Apple Silicon: alto. Vídeo integrado: médio. Celular e tablet: nitidez total em tela pequena. O leve é só para pouca memória. */
const detect = (): Tier => {
  const q = params.get('q')
  if (q === 'high' || q === 'medium' || q === 'mobile' || q === 'low') return q
  const gpu = probe?.name ?? ''
  const coarse = matchMedia('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency || 4
  const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8
  if (mem <= 3 || cores <= 2 || /swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'low'
  if (coarse) return 'mobile'
  if (/nvidia|geforce|quadro|radeon (rx|pro)|apple m\d|\barc\b/i.test(gpu)) return 'high'
  return 'medium'
}

const PRESETS: Record<Tier, Quality> = {
  high: { tier: 'high', dpr: 2, pixels: 6e6, shadow: 4096, shadowEvery: 2, tex: 2048, env: 256, trees: 46, city: 90 },
  medium: { tier: 'medium', dpr: 1.5, pixels: 2.8e6, shadow: 2048, shadowEvery: 3, tex: 2048, env: 128, trees: 40, city: 72 },
  mobile: { tier: 'mobile', dpr: 2.5, pixels: 1.9e6, shadow: 2048, shadowEvery: 3, tex: 1024, env: 128, trees: 30, city: 54 },
  low: { tier: 'low', dpr: 2, pixels: 1.2e6, shadow: 1024, shadowEvery: 4, tex: 512, env: 64, trees: 18, city: 36 },
}

export const quality = PRESETS[detect()]
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
/** densidade máxima para a janela atual: a da própria tela, até o teto do nível */
export const budgetDpr = (w: number, h: number) => Math.min(devicePixelRatio, quality.dpr, Math.sqrt(quality.pixels / Math.max(1, w * h)))
