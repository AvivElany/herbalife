import { z } from 'zod'
import { Article, Recommendation } from '../models/content.ts'

const text = z.string().trim().default('')
// רק כתובות http, כדי שלא ייכנס קישור מסוג javascript:
const link = z.union([z.literal(''), z.url({ protocol: /^https?$/ })]).default('')
const images = z.array(z.string().trim()).default([]).transform((list) => list.filter(Boolean))

// YYYY-MM-DD או DD.MM.YYYY
const date = z
  .string()
  .trim()
  .default('')
  .transform((v) => v.replace(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/, (_, d, m, y) => `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`))
  .pipe(z.union([z.literal(''), z.iso.date(), z.iso.datetime({ offset: true })]))
  .transform((v) => (v ? new Date(v) : null))

export const toSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')

const articles = z.array(
  z
    .object({
      slug: text,
      title: z.string().trim().min(1),
      subtitle: text,
      phrases: z
        .array(z.object({ subtitle: text, text, image: text }))
        .default([])
        .transform((list) => list.filter((p) => p.subtitle || p.text || p.image)),
      mainImage: text,
      images,
      isPublished: z.boolean(),
      publishDate: date,
    })
    .transform((a) => ({ ...a, slug: toSlug(a.slug || a.title) }))
    .refine((a) => a.slug, 'Article title must contain letters or numbers'),
)

const recommendations = z.array(
  z.object({
    fullName: z.object({ firstName: z.string().trim().min(1), lastName: text }),
    socialMedia: z.object({ facebook: link, instagram: link, linkedin: link, twitter: link }),
    recommendation: z.string().trim().min(1),
    image: text,
  }),
)

const assertUnique = (keys: string[], label: string) => {
  if (new Set(keys).size !== keys.length) throw new Error(`Duplicate ${label} in import file`)
}

/** מוסיף או מעדכן כתבות לפי slug (או לפי הכותרת). הקובץ קובע, כולל מצב הפרסום */
export async function importArticles(data: unknown) {
  const parsed = articles.parse(data)
  assertUnique(parsed.map((a) => a.slug), 'article slug')
  await Article.init()
  let created = 0
  for (const article of parsed) {
    const result = await Article.updateOne({ slug: article.slug }, { $set: article, $setOnInsert: { isSample: false } }, { upsert: true })
    created += result.upsertedCount
  }
  return { created, updated: parsed.length - created }
}

/** מוסיף או מעדכן המלצות לפי שם מלא */
export async function importRecommendations(data: unknown) {
  const parsed = recommendations.parse(data)
  assertUnique(parsed.map((r) => `${r.fullName.firstName} ${r.fullName.lastName}`), 'recommender name')
  let created = 0
  for (const item of parsed) {
    const filter = { 'fullName.firstName': item.fullName.firstName, 'fullName.lastName': item.fullName.lastName }
    const result = await Recommendation.updateOne(filter, { $set: item, $setOnInsert: { isSample: false } }, { upsert: true })
    created += result.upsertedCount
  }
  return { created, updated: parsed.length - created }
}
