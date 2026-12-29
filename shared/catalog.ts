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
