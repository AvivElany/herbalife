export interface ArticleCardData {
  slug: string
  title: string
  subtitle: string
  mainImage: string
  /** ISO, או ריק */
  publishDate: string
  isSample: boolean
}

export interface ArticleData extends ArticleCardData {
  phrases: { subtitle: string; text: string; image: string }[]
  images: string[]
}

export const SOCIAL_NETWORKS = ['facebook', 'instagram', 'linkedin', 'twitter'] as const

export interface RecommendationData {
  id: string
  name: string
  socialMedia: Record<(typeof SOCIAL_NETWORKS)[number], string>
  recommendation: string
  image: string
  isSample: boolean
}

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('he-IL', { timeZone: 'UTC' })
