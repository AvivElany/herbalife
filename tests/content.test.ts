import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import { connectDb } from '../server/lib/db.ts'
import { Article, Recommendation } from '../server/models/content.ts'
import { findArticle, listArticles, listRecommendations } from '../server/services/content.ts'
import { importArticles, importRecommendations } from '../server/services/importContent.ts'

let mongo: MongoMemoryServer
const article = {
  title: 'איך מתחילים את הבוקר?',
  subtitle: 'כותרת משנה',
  phrases: [{ subtitle: 'חלק', text: 'טקסט', image: '' }, { subtitle: '', text: '', image: '' }],
  mainImage: '',
  images: ['', ''],
  isPublished: true,
  publishDate: '05.12.2026',
}
const recommendation = {
  fullName: { firstName: 'שם', lastName: 'לבדיקה' },
  socialMedia: { facebook: '', instagram: 'https://example.test/a', linkedin: '', twitter: '' },
  recommendation: 'טקסט',
  image: '',
}

before(async () => {
  mongo = await MongoMemoryServer.create()
  await connectDb(mongo.getUri('content'))
})
beforeEach(() => Promise.all([Article.deleteMany({}), Recommendation.deleteMany({})]))
after(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

test('imports an article, drops empty template parts, and re-import updates it', async () => {
  assert.deepEqual(await importArticles([article]), { created: 1, updated: 0 })
  assert.deepEqual(await importArticles([article]), { created: 0, updated: 1 })
  const saved = await findArticle('איך-מתחילים-את-הבוקר')
  assert.equal(saved?.phrases.length, 1)
  assert.deepEqual(saved?.images, [])
  assert.equal(saved?.publishDate, '2026-12-05T00:00:00.000Z')
})

test('an unpublished article is hidden', async () => {
  await importArticles([{ ...article, isPublished: false }])
  assert.deepEqual(await listArticles(), [])
  assert.equal(await findArticle('איך-מתחילים-את-הבוקר'), null)
})

test('imports recommendations without duplicates, and rejects unsafe links', async () => {
  await importRecommendations([recommendation])
  await importRecommendations([recommendation])
  assert.equal((await listRecommendations()).length, 1)
  const unsafe = { ...recommendation, socialMedia: { ...recommendation.socialMedia, facebook: 'javascript:alert(1)' } }
  await assert.rejects(importRecommendations([unsafe]))
})
