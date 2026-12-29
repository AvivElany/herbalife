export const CATEGORIES = {
  shakes: 'שייקים',
  tablets: 'טבליות',
  supplements: 'תוספים נוספים',
  care: 'טיפוח',
  bottles: 'בקבוקים',
  bundles: 'חבילות',
} as const

export type Category = keyof typeof CATEGORIES

export interface ProductCardData {
  id: string
  name: string
  summary: string
  description?: string
  category: Category
  /* בשקלים */
  fullPrice: number
  salePrice?: number
  image?: string
  flavors: { name: string; image?: string; isRecommended: boolean }[]
  isSample: boolean
}

/** המחיר לתשלום: המוזל אם יש, אחרת המלא */
export const unitPrice = (p: { fullPrice: number; salePrice?: number }) => p.salePrice ?? p.fullPrice

export const formatPrice = (shekels: number) =>
  `${shekels.toLocaleString('he-IL', { maximumFractionDigits: 2 })} ₪`

// ---------- חיפוש ומיון ----------

export const SORTS = {
  category: 'לפי קטגוריה',
  name: 'לפי שם',
  'price-asc': 'מחיר: מהנמוך לגבוה',
  'price-desc': 'מחיר: מהגבוה לנמוך',
} as const

export type Sort = keyof typeof SORTS

/** החיפוש מוצא בשם המוצר ובשמות הטעמים. כל המילים צריכות להופיע */
export function searchProducts(products: ProductCardData[], { q = '', flavor = '', sort = 'category' as Sort }) {
  const words = q.toLocaleLowerCase('he').split(/\s+/).filter(Boolean)
  const matching = products.filter((p) => {
    if (flavor && !p.flavors.some((f) => f.name === flavor)) return false
    const text = [p.name, ...p.flavors.map((f) => f.name)].join(' ').toLocaleLowerCase('he')
    return words.every((word) => text.includes(word))
  })
  const categories = Object.keys(CATEGORIES)
  const byName = (a: ProductCardData, b: ProductCardData) => a.name.localeCompare(b.name, 'he')
  const compare: Record<Sort, (a: ProductCardData, b: ProductCardData) => number> = {
    category: (a, b) => categories.indexOf(a.category) - categories.indexOf(b.category),
    name: byName,
    'price-asc': (a, b) => unitPrice(a) - unitPrice(b) || byName(a, b),
    'price-desc': (a, b) => unitPrice(b) - unitPrice(a) || byName(a, b),
  }
  return matching.toSorted(compare[sort])
}
