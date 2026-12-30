import { useEffect, useRef, type CSSProperties } from 'react'
import { setQty, useBag } from '../bag'
import { file } from '../base'
import { money, PRODUCTS } from '../products'
import { ArrowUpRight } from './icons'
import { Qty } from './Qty'

export function BagDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { lines, total } = useBag()

  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog ref={ref} className="bag" aria-labelledby="bag-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="bag__in">
        <header>
          <h2 id="bag-title">Your bag</h2>
          <button type="button" className="cap" onClick={onClose}>Close</button>
        </header>
        {lines.length === 0 ? (
          <div className="bag__empty">
            <p>Nothing here yet.</p>
            <a className="box cap" href="#shop" onClick={onClose}>See the range<ArrowUpRight /></a>
          </div>
        ) : (
          <>
            <ul>
              {lines.map(({ product: p, qty }) => (
                <li key={p.id}>
                  <span className="bag__pic"><img src={file('worlds/range.webp')} alt="" style={{ '--i': PRODUCTS.indexOf(p) } as CSSProperties} /></span>
                  <div>
                    <strong>Vytron {p.name}</strong>
                    <span>{money(p.price)}</span>
                    <Qty value={qty} min={0} label={p.name} onChange={(n) => setQty(p.id, n)} />
                  </div>
                  <span className="bag__sum">{money(p.price * qty)}</span>
                </li>
              ))}
            </ul>
            <footer>
              <p className="bag__total"><span className="cap">Subtotal</span><strong>{money(total)}</strong></p>
              <p>Demo store. Prices are placeholders and there is no checkout.</p>
            </footer>
          </>
        )}
      </div>
    </dialog>
  )
}
