export type Tier = 'high' | 'medium' | 'low'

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

/** Só placas dedicadas (ou Apple Silicon) recebem o nível alto; vídeo integrado fica no médio e celulares no leve. */
const detect = (): Tier => {
  const q = params.get('q')
  if (q === 'high' || q === 'medium' || q === 'low') return q
  const gpu = probe?.name ?? ''
  const coarse = matchMedia('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency || 4
  const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8
  if (coarse || cores <= 4 || mem <= 4 || /swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'low'
  if (/nvidia|geforce|quadro|radeon (rx|pro)|apple m\d|\barc\b/i.test(gpu)) return 'high'
  return 'medium'
}

const PRESETS: Record<Tier, Quality> = {
  high: { tier: 'high', dpr: 1.5, pixels: 3.2e6, shadow: 2048, shadowEvery: 2, tex: 2048, env: 128, trees: 46, city: 90 },
  medium: { tier: 'medium', dpr: 1.25, pixels: 1.5e6, shadow: 1536, shadowEvery: 3, tex: 1024, env: 128, trees: 34, city: 60 },
  low: { tier: 'low', dpr: 1.5, pixels: 0.8e6, shadow: 1024, shadowEvery: 4, tex: 512, env: 64, trees: 18, city: 36 },
}

export const quality = PRESETS[detect()]
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
/** densidade de desenho para a janela atual, dentro do orçamento de pixels */
export const budgetDpr = (w: number, h: number) => Math.min(devicePixelRatio, quality.dpr, Math.sqrt(quality.pixels / Math.max(1, w * h)))
