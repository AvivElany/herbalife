import './ProductCard.css'
import type { ProductCardData } from '../../../shared/catalog.ts'

export function ProductImage({ product }: { product: ProductCardData }) {
  return product.image ? (
    <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
  ) : (
    <div className="placeholder" aria-hidden="true">
      תמונה תתווסף
    </div>
  )
}
