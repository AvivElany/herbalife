import type { ArticleCardData, ProductCardData } from '../../shared/catalog.ts'
import { Article, Product } from '../models/catalog.ts'

export async function listProducts({ recommendedOnly = false } = {}): Promise<ProductCardData[]> {
  const products = await Product.find({ isPublished: true, ...(recommendedOnly && { isRecommended: true }) })
    .sort({ category: 1, name: 1 })
    .lean()
  // מוצר בלי מחיר לא מוצג, גם אם סומן כמפורסם ישירות במסד
  const priced = products.flatMap((p) =>
    p.listPrice == null || p.salePrice == null ? [] : [{ ...p, listPrice: p.listPrice, salePrice: p.salePrice }],
  )
  return priced.map((p) => ({
    id: String(p._id),
    name: p.name,
    summary: p.summary,
    description: p.description,
    category: p.category,
    listPrice: p.listPrice,
    salePrice: p.salePrice,
    image: p.image,
    isSample: p.isSample,
  }))
}

export async function listArticles(limit = 50): Promise<ArticleCardData[]> {
  const articles = await Article.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(limit).lean()
  return articles.map((a) => ({ slug: a.slug, title: a.title, summary: a.summary, isSample: a.isSample }))
}

export async function findArticle(slug: string) {
  const article = await Article.findOne({ slug: String(slug), isPublished: true }).lean()
  return article && { title: article.title, summary: article.summary, body: article.body, isSample: article.isSample }
}
