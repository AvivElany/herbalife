import './QuantityPicker.css'
import { MAX_QUANTITY } from '../../lib/cart.ts'

export function QuantityPicker({ value, onChange, label }: { value: number; onChange: (value: number) => void; label: string }) {
  const clamp = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(n) || 1))
  return (
    <div className="quantity" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(clamp(value - 1))} disabled={value <= 1} aria-label="הפחתת כמות">
        −
      </button>
      <input
        type="number"
        min={1}
        max={MAX_QUANTITY}
        value={value}
        onChange={(e) => onChange(clamp(e.target.valueAsNumber))}
        aria-label="כמות"
      />
      <button type="button" onClick={() => onChange(clamp(value + 1))} disabled={value >= MAX_QUANTITY} aria-label="הוספת כמות">
        +
      </button>
    </div>
  )
}
