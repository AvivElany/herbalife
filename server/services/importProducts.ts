import { z } from 'zod'
import { CATEGORIES, type Category } from '../../shared/catalog.ts'
import { Product } from '../models/catalog.ts'

const text = z.string().nullish().transform((v) => v ?? undefined)
const price = z.number().int().min(0).nullish()

const variant = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  flavor: text,
  size: text,
  image: text,
  images: z.array(z.string()),
  kosherMehadrin: z.boolean(),
  labelUrl: text,
  factSheetUrl: text,
  kosherCertificateUrl: text,
  sourceUrl: text,
  notes: text,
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
    variants: z.array(variant).min(1),
    sourceSections: z.array(z.string()),
    sourceCategories: z.array(z.string()),
    listPrice: price,
    salePrice: price,
  }),
)

/**
 * מוסיף או מעדכן מוצרים לפי slug.
 * נתוני הקטלוג נדרסים בכל ייבוא. קטגוריה וסימוני פרסום והמלצה נקבעים רק ביצירה, כדי לא לדרוס שינויים ידניים.
 * מחיר מתעדכן רק אם מופיע בקובץ (באגורות).
 */
export async function importProducts(data: unknown) {
  const parsed = products.parse(data)
  const slugs = parsed.map((p) => p.slug)
  if (new Set(slugs).size !== slugs.length) throw new Error('Duplicate slug in import file')

  await Product.init()
  const operations = parsed.map(({ slug, category, listPrice, salePrice, ...catalog }) => ({
    slug,
    update: {
      $set: {
        ...catalog,
        ...(listPrice != null && { listPrice }),
        ...(salePrice != null && { salePrice }),
      },
      $setOnInsert: { category, isPublished: false, isRecommended: false, isSample: false },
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
