import type { ArticleCardData, ArticleData, RecommendationData } from '../../shared/content.ts'
import { Article, Recommendation, type ArticleDoc } from '../models/content.ts'

const card = (a: ArticleDoc): ArticleCardData => ({
  slug: a.slug,
  title: a.title,
  subtitle: a.subtitle,
  mainImage: a.mainImage,
  publishDate: a.publishDate?.toISOString() ?? '',
  isSample: a.isSample,
})

export async function listArticles(limit = 50): Promise<ArticleCardData[]> {
  const articles = await Article.find({ isPublished: true }).sort({ publishDate: -1 }).limit(limit).lean()
  return articles.map(card)
}

export async function findArticle(slug: string): Promise<ArticleData | null> {
  const article = await Article.findOne({ slug: String(slug), isPublished: true }).lean()
  return (
    article && {
      ...card(article),
      phrases: article.phrases.map(({ subtitle, text, image }) => ({ subtitle, text, image })),
      images: [...article.images],
    }
  )
}

export async function listRecommendations(limit = 100): Promise<RecommendationData[]> {
  const items = await Recommendation.find().sort({ _id: 1 }).limit(limit).lean()
  return items.map((r) => ({
    id: String(r._id),
    name: `${r.fullName.firstName} ${r.fullName.lastName}`.trim(),
    socialMedia: {
      facebook: r.socialMedia.facebook,
      instagram: r.socialMedia.instagram,
      linkedin: r.socialMedia.linkedin,
      twitter: r.socialMedia.twitter,
    },
    recommendation: r.recommendation,
    image: r.image,
    isSample: r.isSample,
  }))
}
