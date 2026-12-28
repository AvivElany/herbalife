import './ProductCard.css'
import '../Card/Card.css'
import { CATEGORIES, type ProductCardData } from '../../../shared/catalog.ts'
import { Prices } from './Prices.tsx'
import { ProductImage } from './ProductImage.tsx'

export function ProductCard({ product, onOpen }: { product: ProductCardData; onOpen?: () => void }) {
  return (
    <article className="card">
      <ProductImage product={product} />
      <p className="tag">
        {CATEGORIES[product.category]}
        {product.isSample && ' · דוגמה'}
      </p>
      <h3>
        {onOpen ? (
          <button type="button" className="card-open" onClick={onOpen} aria-haspopup="dialog">
            {product.name}
          </button>
        ) : (
          product.name
        )}
      </h3>
      <p>{product.summary}</p>
      <Prices sale={product.salePrice} list={product.listPrice} />
    </article>
  )
}
