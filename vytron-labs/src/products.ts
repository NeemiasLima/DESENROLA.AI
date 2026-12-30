export type Product = {
  id: 'whey' | 'creatine' | 'pulse' | 'hydrate'
  code: string
  name: string
  kind: string
  line: [string, string]
  tub: string
  price: number // demo price, US dollars
  accent: string
  tint: string // headline
  fog: [deep: string, bright: string]
  spark: string
}

export const PRODUCTS: Product[] = [
  { id: 'whey', code: 'VL–01', name: 'Whey', kind: 'Whey protein', line: ['After training.', 'Every training.'], tub: 'Matte black tub, ribbed lid, electric blue band.', price: 54, accent: '#3f8bff', tint: '#a9cbff', fog: ['#040d22', '#2a62b8'], spark: '#bfe0ff' },
  { id: 'creatine', code: 'VL–02', name: 'Creatine', kind: 'Creatine', line: ['Plain powder.', 'Black tub.'], tub: 'Matte black tub, ribbed lid, silver band.', price: 36, accent: '#c4c9d1', tint: '#cfd5df', fog: ['#0a0c10', '#76808f'], spark: '#ffffff' },
  { id: 'pulse', code: 'VL–03', name: 'Pulse', kind: 'Pre-workout', line: ['Before the', 'first set.'], tub: 'Matte black tub, ribbed lid, signal orange band.', price: 42, accent: '#ff5a2b', tint: '#ffab91', fog: ['#160502', '#ad3410'], spark: '#ffb066' },
  { id: 'hydrate', code: 'VL–04', name: 'Hydrate', kind: 'Hydration mix', line: ['Between sets.', 'Between rounds.'], tub: 'Matte black tub, ribbed lid, teal band.', price: 32, accent: '#1fcab4', tint: '#9aefe2', fog: ['#02120f', '#17806f'], spark: '#ffd08a' },
]

export const money = (n: number) => `$${n.toFixed(2)}`
export const two = (n: number) => String(n).padStart(2, '0')
