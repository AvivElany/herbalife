import mongoose from 'mongoose'
import { CATEGORIES, type Category } from '../../shared/catalog.ts'

export interface ProductFlavor {
  name: string
  image?: string
  isRecommended: boolean
}

export interface ProductDoc {
  name: string
  /** מזהה קבוע לייבוא. חסר במוצרים שלא יובאו */
  slug?: string
  summary: string
  description?: string
  category: Category
  /** בשקלים, כמו במחירון. חובה רק במוצר מפורסם */
  fullPrice?: number
  /** בשקלים. מחיר מוזל, אם יש */
  salePrice?: number
  image?: string
  images: string[]
  flavors: ProductFlavor[]
  sourceSections: string[]
  sourceCategories: string[]
  isRecommended: boolean
  isPublished: boolean
  isSample: boolean
}

const flag = (value: boolean) => ({ type: Boolean, default: value })
const price = { type: Number, min: 0 }

const flavorSchema = new mongoose.Schema<ProductFlavor>(
  { name: { type: String, required: true }, image: String, isRecommended: flag(false) },
  { _id: false },
)

const productSchema = new mongoose.Schema<ProductDoc>(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true, sparse: true },
    summary: { type: String, default: '' },
    description: String,
    category: { type: String, enum: Object.keys(CATEGORIES), required: true },
    fullPrice: {
      ...price,
      required(this: ProductDoc) {
        return this.isPublished
      },
    },
    // ריק עד שמזינים ידנית או מחשבים
    salePrice: { ...price, default: null },
    image: String,
    images: [String],
    flavors: [flavorSchema],
    sourceSections: [String],
    sourceCategories: [String],
    isRecommended: flag(false),
    isPublished: flag(false),
    isSample: flag(false),
  },
  // המסמך מכיל רק את שדות מבנה הנתונים (ו-_id)
  { versionKey: false },
)

export const Product: mongoose.Model<ProductDoc> =
  mongoose.models.Product ?? mongoose.model<ProductDoc>('Product', productSchema)