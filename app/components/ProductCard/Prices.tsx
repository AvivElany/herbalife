import './Prices.css'
import { formatPrice } from '../../../shared/catalog.ts'

export function Prices({ sale, full }: { sale?: number; full: number }) {
  const discounted = sale != null && sale < full


  return (
    <p className="prices">
      <span className="list">
        מחיר מלא: {discounted ? <s>{formatPrice(full)}</s> : <strong className="sale">{formatPrice(full)}</strong>}
      </span>
      {discounted ? (
        <span className="list">
          מחיר אחרי הנחה: <strong className="sale">{formatPrice(sale)}</strong>
        </span>
      ) : (
        <span className="pending">מחיר אחרי הנחה: מחיר יעודכן בהמשך</span>
      )}
    </p>
  )
}
