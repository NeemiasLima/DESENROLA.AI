export type Product = {
  id: 'whey' | 'creatine' | 'pulse' | 'hydrate'
  name: string
  kind: string
  tub: string
  price: number // demo price, US dollars
  accent: string
  fog: [deep: string, bright: string]
  spark: string
}

export const PRODUCTS: Product[] = [
  { id: 'whey', name: 'Whey', kind: 'Whey protein powder', tub: 'Matte black tub, ribbed lid, electric blue band. 148 × 231 mm.', price: 54, accent: '#6ba4ff', fog: ['#030b20', '#1a52b4'], spark: '#a9ccff' },
  { id: 'creatine', name: 'Creatine', kind: 'Creatine powder', tub: 'Matte black tub, ribbed lid, silver band. 148 × 231 mm.', price: 36, accent: '#ccd3de', fog: ['#090b0f', '#626c7b'], spark: '#e8edf5' },
  { id: 'pulse', name: 'Pulse', kind: 'Pre-workout powder', tub: 'Matte black tub, ribbed lid, signal orange band. 148 × 231 mm.', price: 42, accent: '#ff7147', fog: ['#140402', '#a42a0a'], spark: '#ff9148' },
  { id: 'hydrate', name: 'Hydrate', kind: 'Hydration drink mix', tub: 'Matte black tub, ribbed lid, teal band. 148 × 231 mm.', price: 32, accent: '#3ed6c2', fog: ['#02110f', '#0c7a6d'], spark: '#9cf0e4' },
]

export const money = (n: number) => `$${n.toFixed(2)}`
