import './RecommendedProducts.css'
import { Link } from 'react-router'
import type { ProductCardData } from '../../../shared/catalog.ts'
import { useProductDialog } from '../ProductDialog/useProductDialog.tsx'
import { ProductGrid } from '../ProductGrid/ProductGrid.tsx'

export function RecommendedProducts({ products }: { products: ProductCardData[] }) {
  const { open, dialog } = useProductDialog()
  if (products.length === 0) return null
  return (
    <section className="recommended" aria-labelledby="recommended-title">
      <h2 id="recommended-title">מוצרים מומלצים</h2>
      <p className="intro">לחיצה על מוצר פותחת את הפרטים, הטעמים וההוספה לסל.</p>
      <ProductGrid products={products} onOpen={open} />
      <p className="all">
        <Link to="/he/products" className="button">
          לכל המוצרים
        </Link>
      </p>
      {dialog}
    </section>
  )
}
