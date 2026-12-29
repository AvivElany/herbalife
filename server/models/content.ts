import mongoose from 'mongoose'

export interface ArticlePhrase {
  subtitle: string
  text: string
  image: string
}

export interface ArticleDoc {
  /** כתובת העמוד ומזהה לייבוא */
  slug: string
  title: string
  subtitle: string
  phrases: ArticlePhrase[]
  mainImage: string
  images: string[]
  publishDate: Date | null
  isPublished: boolean
  isSample: boolean
}

export interface RecommendationDoc {
  fullName: { firstName: string; lastName: string }
  socialMedia: { facebook: string; instagram: string; linkedin: string; twitter: string }
  recommendation: string
  image: string
  isSample: boolean
}

const text = { type: String, default: '' }
const flag = { type: Boolean, default: false }

const phraseSchema = new mongoose.Schema<ArticlePhrase>({ subtitle: text, text, image: text }, { _id: false })

const articleSchema = new mongoose.Schema<ArticleDoc>(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    subtitle: text,
    phrases: [phraseSchema],
    mainImage: text,
    images: [String],
    publishDate: { type: Date, default: null },
    isPublished: flag,
    isSample: flag,
  },
  { versionKey: false },
)

const recommendationSchema = new mongoose.Schema<RecommendationDoc>(
  {
    fullName: { firstName: { type: String, required: true }, lastName: text },
    socialMedia: { facebook: text, instagram: text, linkedin: text, twitter: text },
    recommendation: { type: String, required: true },
    image: text,
    isSample: flag,
  },
  { versionKey: false },
)

export const Article: mongoose.Model<ArticleDoc> =
  mongoose.models.Article ?? mongoose.model<ArticleDoc>('Article', articleSchema)
export const Recommendation: mongoose.Model<RecommendationDoc> =
  mongoose.models.Recommendation ?? mongoose.model<RecommendationDoc>('Recommendation', recommendationSchema)
