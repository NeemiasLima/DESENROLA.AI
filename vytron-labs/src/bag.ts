import { useSyncExternalStore } from 'react'
import { PRODUCTS, type Product } from './products'

type Id = Product['id']
type Bag = Partial<Record<Id, number>>

const KEY = 'vytron-bag'
const MAX = 20
const listeners = new Set<() => void>()

function read(): Bag {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    const out: Bag = {}
    for (const { id } of PRODUCTS) {
      const n = (raw as Bag)?.[id]
      if (Number.isInteger(n) && n! > 0) out[id] = Math.min(MAX, n!)
    }
    return out
  } catch {
    return {}
  }
}

let bag = read()

export function setQty(id: Id, qty: number) {
  bag = { ...bag, [id]: Math.max(0, Math.min(MAX, qty)) }
  if (!bag[id]) delete bag[id]
  try { localStorage.setItem(KEY, JSON.stringify(bag)) } catch { /* private mode */ }
  listeners.forEach((l) => l())
}

export const add = (id: Id, qty = 1) => setQty(id, (bag[id] ?? 0) + qty)

export function useBag() {
  const b = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => bag)
  const lines = PRODUCTS.filter((p) => b[p.id]).map((p) => ({ product: p, qty: b[p.id]! }))
  return { lines, count: lines.reduce((n, l) => n + l.qty, 0), total: lines.reduce((n, l) => n + l.qty * l.product.price, 0) }
}
