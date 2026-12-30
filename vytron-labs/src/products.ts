export type Product = {
  id: 'whey' | 'creatine' | 'pulse' | 'hydrate'
  code: string
  name: string
  kind: string
  line: string
  accent: string // interface and rim light
  fog: [string, string] // deep, bright
  spark: string
}

/** Presentation copy only: no doses, no composition, no benefits. The brand is fictional. */
export const PRODUCTS: Product[] = [
  { id: 'whey', code: 'VL–01', name: 'Whey', kind: 'Protein formula', line: 'The one the whole range was built around.', accent: '#5f9bff', fog: ['#04102b', '#1d63d8'], spark: '#bcd8ff' },
  { id: 'creatine', code: 'VL–02', name: 'Creatine', kind: 'Classic formula', line: 'Plain, silver, and nothing to decode.', accent: '#dfe4ec', fog: ['#0b0d12', '#7d8797'], spark: '#ffffff' },
  { id: 'pulse', code: 'VL–03', name: 'Pulse', kind: 'Pre-workout mix', line: 'For the minute before the first set.', accent: '#ff6a3d', fog: ['#1a0502', '#c8330c'], spark: '#ff8a3a' },
  { id: 'hydrate', code: 'VL–04', name: 'Hydrate', kind: 'Hydration formula', line: 'For the hour after the last one.', accent: '#2fd9c3', fog: ['#021613', '#0f9b8a'], spark: '#b6fff3' },
]
