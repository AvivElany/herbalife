import mongoose from 'mongoose'
import { CATEGORIES, type Category } from '../../shared/catalog.ts'

export interface ProductVariant {
  sku: string
  name: string
  flavor?: string
  size?: string
  image?: string
  images: string[]
  kosherMehadrin: boolean
  labelUrl?: string
  factSheetUrl?: string
  kosherCertificateUrl?: string
  sourceUrl?: string
  notes?: string
}

export interface ProductDoc {
  name: string
  /** מזהה קבוע לייבוא. חסר במוצרים שלא יובאו */
  slug?: string
  summary: string
  description?: string
  category: Category
  /** באגורות. חובה רק במוצר מפורסם */
  listPrice?: number
  salePrice?: number
  image?: string
  images: string[]
  variants: ProductVariant[]
  sourceSections: string[]
  sourceCategories: string[]
  isRecommended: boolean
  isPublished: boolean
  isSample: boolean
}

export interface ArticleDoc {
  slug: string
  title: string
  summary: string
  body: string
  publishedAt: Date
  isPublished: boolean
  isSample: boolean
}

const flag = (value: boolean) => ({ type: Boolean, default: value })
const agorot = {
  type: Number,
  min: 0,
  validate: Number.isInteger,
  required(this: ProductDoc) {
    return this.isPublished
  },
}

const variantSchema = new mongoose.Schema<ProductVariant>(
  {
    // לא ייחודי: באתר המקור אותו מק"ט מופיע בשני מוצרים
    sku: { type: String, required: true },
    name: { type: String, required: true },
    flavor: String,
    size: String,
    image: String,
    images: [String],
    kosherMehadrin: flag(false),
    labelUrl: String,
    factSheetUrl: String,
    kosherCertificateUrl: String,
    sourceUrl: String,
    notes: String,
  },
  { _id: false },
)

const productSchema = new mongoose.Schema<ProductDoc>(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true, sparse: true },
    summary: { type: String, default: '' },
    description: String,
    category: { type: String, enum: Object.keys(CATEGORIES), required: true },
    listPrice: agorot,
    salePrice: agorot,
    image: String,
    images: [String],
    variants: [variantSchema],
    sourceSections: [String],
    sourceCategories: [String],
    isRecommended: flag(false),
    isPublished: flag(false),
    isSample: flag(false),
  },
  { timestamps: true },
)

const articleSchema = new mongoose.Schema<ArticleDoc>(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    body: { type: String, default: '' },
    publishedAt: { type: Date, default: Date.now },
    isPublished: flag(false),
    isSample: flag(false),
  },
  { timestamps: true },
)

export const Product: mongoose.Model<ProductDoc> =
  mongoose.models.Product ?? mongoose.model<ProductDoc>('Product', productSchema)
export const Article: mongoose.Model<ArticleDoc> =
  mongoose.models.Article ?? mongoose.model<ArticleDoc>('Article', articleSchema)
