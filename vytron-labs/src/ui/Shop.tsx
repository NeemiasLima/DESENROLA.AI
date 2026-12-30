import { useState, type CSSProperties } from 'react'
import { add } from '../bag'
import { file } from '../base'
import { money, PRODUCTS, two } from '../products'
import { ArrowUpRight } from './icons'
import { Qty } from './Qty'

export function Shop({ onAdded }: { onAdded: () => void }) {
  const [at, setAt] = useState(0)
  const [qty, setCount] = useState(1)
  const p = PRODUCTS[at]
  const pick = (i: number) => { setAt(i); setCount(1) }

  return (
    <section id="shop" className="shop" tabIndex={-1} aria-labelledby="shop-title" style={{ '--i': at } as CSSProperties}>
      <div className="shop__head">
        <h2 id="shop-title">Get<em>yours.</em></h2>
        <p className="cap">Demo store. Prices are placeholders.</p>
      </div>
      <div className="shop__shelf">
        <img src={file('worlds/range.webp')} width="2400" height="1000" loading="lazy" alt="Four black VYTRON tubs side by side: Whey with a blue band, Creatine with silver, Pulse with orange, Hydrate with teal." />
        <div className="shop__pick" role="group" aria-label="Choose a product">
          {PRODUCTS.map((x, i) => (
            <button key={x.id} type="button" className="cap" aria-pressed={i === at} onClick={() => pick(i)} style={{ '--dot': x.accent } as CSSProperties}>
              <span className="picker__n">{two(i + 1)}</span><i aria-hidden="true" /><span>{x.name}</span><span>{money(x.price)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="shop__detail" style={{ '--accent': p.accent } as CSSProperties}>
        <h3>Vytron<br />{p.name}</h3>
        <p>{p.kind} powder. {p.tub}<br />148 mm wide, 231 mm tall.</p>
        <div className="shop__buy">
          <strong>{money(p.price * qty)}</strong>
          <Qty value={qty} label={p.name} onChange={setCount} />
          <button type="button" className="box cap" onClick={() => { add(p.id, qty); setCount(1); onAdded() }}>Add to bag<ArrowUpRight /></button>
        </div>
      </div>
    </section>
  )
}
