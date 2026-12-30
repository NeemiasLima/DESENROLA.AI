import { useState, type CSSProperties } from 'react'
import { add } from '../bag'
import { file } from '../base'
import { money, PRODUCTS } from '../products'
import { Qty } from './Qty'

export function Shop({ onAdded }: { onAdded: () => void }) {
  const [at, setAt] = useState(0)
  const [qty, setCount] = useState(1)
  const p = PRODUCTS[at]
  const pick = (i: number) => { setAt(i); setCount(1) }

  return (
    <section id="shop" className="shop" tabIndex={-1} aria-labelledby="shop-title" style={{ '--i': at } as CSSProperties}>
      <h2 id="shop-title">The range</h2>
      <div className="shop__shelf">
        <img src={file('worlds/range.webp')} width="2400" height="1000" loading="lazy" alt="Four black VYTRON tubs side by side: Whey with a blue band, Creatine with silver, Pulse with orange, Hydrate with teal." />
        <div className="shop__pick" role="group" aria-label="Choose a product">
          {PRODUCTS.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={i === at} onClick={() => pick(i)} style={{ '--dot': x.accent } as CSSProperties}>
              <span>{x.name}</span><span>{money(x.price)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="shop__detail">
        <h3>Vytron {p.name}</h3>
        <p>{p.kind}. {p.tub}</p>
        <div className="shop__buy">
          <strong>{money(p.price)}</strong>
          <Qty value={qty} label={p.name} onChange={setCount} />
          <button type="button" className="btn" onClick={() => { add(p.id, qty); setCount(1); onAdded() }}>Add to bag</button>
        </div>
        <small>Demo price</small>
      </div>
    </section>
  )
}
