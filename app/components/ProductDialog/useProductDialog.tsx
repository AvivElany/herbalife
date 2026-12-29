import { useState } from 'react'
import type { ProductCardData } from '../../../shared/catalog.ts'
import { ProductDialog } from './ProductDialog.tsx'

/** חלון צף אחד לכל רשימת מוצרים */
export function useProductDialog() {
  const [selected, setSelected] = useState<ProductCardData | null>(null)
  return {
    open: setSelected,
    dialog: selected && <ProductDialog key={selected.id} product={selected} onClose={() => setSelected(null)} />,
  }
}
