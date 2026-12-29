import catalog from '../../data/products-priced.json' with { type: 'json' }
import { Product } from '../models/catalog.ts'
import { Article, Recommendation } from '../models/content.ts'
import { importProducts } from './importProducts.ts'

// כתבות והמלצות לדוגמה. המוצרים נטענים מקובץ הקטלוג
const common = { isPublished: true, isSample: true }

const ARTICLES = [
  { slug: 'breakfast-planning', title: 'איך מתכננים ארוחת בוקר' },
  { slug: 'water-during-day', title: 'לזכור לשתות מים במהלך היום' },
  { slug: 'reading-labels', title: 'איך קוראים תווית תזונתית' },
  { slug: 'weekly-shopping', title: 'רשימת קניות שבועית מסודרת' },
].map((a) => ({
  ...a,
  ...common,
  subtitle: 'כתבת דוגמה. כאן תופיע כותרת המשנה.',
  publishDate: new Date('2026-12-01'),
  phrases: [1, 2].map((n) => ({ subtitle: `כותרת חלק ${n}`, text: 'הטקסט האמיתי ייכתב ויאושר לפני פתיחת האתר.' })),
}))

const RECOMMENDATIONS = [1, 2, 3].map((n) => ({
  fullName: { firstName: 'שם', lastName: `לדוגמה ${n}` },
  recommendation: 'כאן תופיע המלצה אמיתית, באישור מי שכתב אותה.',
  isSample: true,
}))

export async function seedSampleData() {
  if (!(await Product.exists({}))) await importProducts(catalog)
  if (!(await Article.exists({}))) await Article.insertMany(ARTICLES)
  if (!(await Recommendation.exists({}))) await Recommendation.insertMany(RECOMMENDATIONS)
}
