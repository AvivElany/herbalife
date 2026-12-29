import type { ProductCardData } from '../../shared/catalog.ts'
import { Product } from '../models/catalog.ts'

export async function listProducts({ recommendedOnly = false } = {}): Promise<ProductCardData[]> {
  const products = await Product.find({ isPublished: true, ...(recommendedOnly && { isRecommended: true }) })
    .sort({ category: 1, name: 1 })
    .lean()
  // מוצר בלי מחיר לא מוצג, גם אם סומן כמפורסם ישירות במסד
  const priced = products.flatMap((p) => (p.fullPrice == null ? [] : [{ ...p, fullPrice: p.fullPrice }]))
  return priced.map((p) => ({
    id: String(p._id),
    name: p.name,
    summary: p.summary,
    description: p.description,
    category: p.category,
    fullPrice: p.fullPrice,
    salePrice: p.salePrice ?? undefined,
    image: p.image,
    flavors: (p.flavors ?? []).map(({ name, image, isRecommended }) => ({ name, image, isRecommended })),
    isSample: p.isSample,
  }))
}
