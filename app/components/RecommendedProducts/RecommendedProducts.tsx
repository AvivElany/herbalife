import { useState } from 'react'
import { Link } from 'react-router'
import type { ProductCardData } from '../../../shared/catalog.ts'
import { ProductCard } from '../ProductCard/ProductCard.tsx'
import { ProductDialog } from '../ProductDialog/ProductDialog.tsx'
import { Rail } from '../Rail/Rail.tsx'

export function RecommendedProducts({ products }: { products: ProductCardData[] }) {
  const [selected, setSelected] = useState<ProductCardData | null>(null)
  return (
    <>
      <Rail
        title="מוצרים מומלצים"
        more={<Link to="/he/products">לכל המוצרים</Link>}
        items={products.map((p) => ({ key: p.id, node: <ProductCard product={p} onOpen={() => setSelected(p)} /> }))}
      />
      {selected && <ProductDialog key={selected.id} product={selected} onClose={() => setSelected(null)} />}
    </>
  )
}
