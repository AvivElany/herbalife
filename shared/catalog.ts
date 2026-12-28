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
  /** באגורות */
  listPrice: number
  salePrice: number
  image?: string
  isSample: boolean
}

export interface ArticleCardData {
  slug: string
  title: string
  summary: string
  isSample: boolean
}

export const formatPrice = (agorot: number) =>
  `${(agorot / 100).toLocaleString('he-IL', { maximumFractionDigits: 2 })} ₪`
