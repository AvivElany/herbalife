import './ProductGrid.css'
import type { ProductCardData } from '../../../shared/catalog.ts'
import { ProductCard } from '../ProductCard/ProductCard.tsx'

export function ProductGrid({ products, onOpen }: { products: ProductCardData[]; onOpen: (product: ProductCardData) => void }) {
  return (
    <ul className="product-grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} onOpen={() => onOpen(product)} />
        </li>
      ))}
    </ul>
  )
}
