import './ProductCard.css'
import '../Card/Card.css'
import { CATEGORIES, formatPrice, type ProductCardData } from '../../../shared/catalog.ts'
import { Prices } from './Prices.tsx'
import { ProductImage } from './ProductImage.tsx'

export function ProductCard({ product, onOpen }: { product: ProductCardData; onOpen: () => void }) {
  const saving = product.fullPrice - (product.salePrice ?? product.fullPrice)
  return (
    <article className="card">
      <ProductImage product={product} />
      {saving > 0 && <p className="badge">חיסכון {formatPrice(saving)}</p>}
      <p className="tag">
        {CATEGORIES[product.category]}
        {product.isSample && ' · דוגמה'}
      </p>
      <h3>
        <button type="button" className="card-open" onClick={onOpen} aria-haspopup="dialog">
          {product.name}
        </button>
      </h3>
      <p className="summary">{product.summary}</p>
      {product.flavors.length > 1 && <p className="flavor-count">{product.flavors.length} טעמים</p>}
      <Prices sale={product.salePrice} full={product.fullPrice} />
    </article>
  )
}
