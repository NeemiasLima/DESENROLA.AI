type Props = { value: number; min?: number; label: string; onChange: (n: number) => void }

export const Qty = ({ value, min = 1, label, onChange }: Props) => (
  <div className="qty" role="group" aria-label={`Quantity, ${label}`}>
    <button type="button" aria-label="One less" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
    <output aria-live="polite">{value}</output>
    <button type="button" aria-label="One more" disabled={value >= 20} onClick={() => onChange(value + 1)}>+</button>
  </div>
)
