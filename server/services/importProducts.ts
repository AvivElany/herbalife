import mongoose from 'mongoose'
import { z } from 'zod'
import { CATEGORIES, type Category } from '../../shared/catalog.ts'
import { Product } from '../models/catalog.ts'

const text = z.string().nullish().transform((v) => v ?? undefined)
// "" במבנה הנתונים פירושו שאין מחיר
const price = z.preprocess((v) => (v === '' ? undefined : v), z.number().min(0).nullish())

const flavor = z.object({
  name: z.string().min(1),
  image: text,
  isRecommended: z.boolean(),
})

const products = z.array(
  z.object({
    name: z.string().min(1),
    slug: z.string().min(1),
    summary: z.string(),
    description: z.string(),
    category: z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]]),
    image: text,
    images: z.array(z.string()),
    flavors: z.array(flavor),
    sourceSections: z.array(z.string()),
    sourceCategories: z.array(z.string()),
    fullPrice: price,
    salePrice: price,
    isPublished: z.boolean().default(false),
    isRecommended: z.boolean().default(false),
  }),
)

/**
 * מוסיף או מעדכן מוצרים לפי slug.
 * נתוני הקטלוג נדרסים בכל ייבוא. קטגוריה וסימוני פרסום והמלצה נלקחים מהקובץ רק במוצר חדש, כדי לשמור שינויים ידניים.
 * מחיר מתעדכן רק אם מופיע בקובץ (בשקלים).
 */
export async function importProducts(data: unknown) {
  const parsed = products.parse(data)
  const slugs = parsed.map((p) => p.slug)
  if (new Set(slugs).size !== slugs.length) throw new Error('Duplicate slug in import file')

  await Product.init()
  const existing = await Product.find({ slug: mongoose.trusted({ $in: slugs }) }, { slug: 1, flavors: 1 }).lean()
  const recommended = new Set(
    existing.flatMap((p) => p.flavors.filter((f) => f.isRecommended).map((f) => `${p.slug}/${f.name}`)),
  )
  const operations = parsed.map(({ slug, category, fullPrice, salePrice, flavors, isPublished, isRecommended, ...catalog }) => ({
    slug,
    update: {
      $set: {
        ...catalog,
        flavors: flavors.map((f) => ({ ...f, isRecommended: f.isRecommended || recommended.has(`${slug}/${f.name}`) })),
        ...(fullPrice != null && { fullPrice }),
        ...(salePrice != null && { salePrice }),
      },
      $setOnInsert: { category, isPublished, isRecommended, isSample: false },
    },
  }))
  // הכל נבדק לפני הכתיבה הראשונה
  for (const { slug, update } of operations) await new Product({ slug, ...update.$set, ...update.$setOnInsert }).validate()

  let created = 0
  for (const { slug, update } of operations) {
    const result = await Product.updateOne({ slug }, update, { upsert: true })
    created += result.upsertedCount
  }
  return { created, updated: operations.length - created }
}
