import { Article, Product } from '../models/catalog.ts'

const common = { isPublished: true, isSample: true }

// נתוני הדגמה בלבד: לא מוצרים אמיתיים ולא מחירים אמיתיים
const PRODUCTS = [
  { name: 'שייק לדוגמה', category: 'shakes', listPrice: 20000, salePrice: 14000 },
  { name: 'טבליות לדוגמה', category: 'tablets', listPrice: 12000, salePrice: 8400 },
  { name: 'תוסף לדוגמה', category: 'supplements', listPrice: 15000, salePrice: 10500 },
  { name: 'מוצר טיפוח לדוגמה', category: 'care', listPrice: 10000, salePrice: 7000 },
  { name: 'בקבוק לדוגמה', category: 'bottles', listPrice: 5000, salePrice: 3500 },
  { name: 'חבילה לדוגמה', category: 'bundles', listPrice: 90000, salePrice: 63000 },
].map((p) => ({ ...p, ...common, isRecommended: true, summary: 'תיאור קצר של המוצר יופיע כאן.',
  description: 'כאן יופיע הפירוט המלא של המוצר: מה הוא מכיל, איך משתמשים בו, גודל האריזה וטעמים.',
}))

const ARTICLES = [
  { slug: 'breakfast-planning', title: 'איך מתכננים ארוחת בוקר' },
  { slug: 'water-during-day', title: 'לזכור לשתות מים במהלך היום' },
  { slug: 'reading-labels', title: 'איך קוראים תווית תזונתית' },
  { slug: 'weekly-shopping', title: 'רשימת קניות שבועית מסודרת' },
].map((a) => ({
  ...a,
  ...common,
  summary: 'כתבת דוגמה. כאן יופיע תקציר קצר.',
  body: 'זוהי כתבת דוגמה. הטקסט האמיתי ייכתב ויאושר לפני פתיחת האתר.',
}))

export async function seedSampleData() {
  if (!(await Product.exists({}))) await Product.insertMany(PRODUCTS)
  if (!(await Article.exists({}))) await Article.insertMany(ARTICLES)
}
