import './Prices.css'
import { formatPrice } from '../../../shared/catalog.ts'

export function Prices({ sale, list }: { sale: number; list: number }) {
  return (
    <p className="prices">
      <span className="sale">
        <span className="sr-only">המחיר שלנו: </span>
        {formatPrice(sale)}
      </span>
      {list > sale && (
        <span className="list">
          מחיר מחירון: <s>{formatPrice(list)}</s>
        </span>
      )}
    </p>
  )
}
