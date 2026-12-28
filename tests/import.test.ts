import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, beforeEach, test } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import { connectDb } from '../server/lib/db.ts'
import { Product } from '../server/models/catalog.ts'
import { listProducts } from '../server/services/catalog.ts'
import { importProducts } from '../server/services/importProducts.ts'

let mongo: MongoMemoryServer
const file = JSON.parse(await readFile(new URL('../data/products.json', import.meta.url), 'utf8')) as {
  slug: string
  variants: unknown[]
}[]

before(async () => {
  mongo = await MongoMemoryServer.create()
  await connectDb(mongo.getUri('test'))
})
beforeEach(() => Product.deleteMany({}))
after(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

test('imports the whole catalog as unpublished, and re-import creates no duplicates', async () => {
  assert.deepEqual(await importProducts(file), { created: file.length, updated: 0 })
  assert.deepEqual(await importProducts(file), { created: 0, updated: file.length })

  const saved = await Product.find().lean()
  assert.equal(saved.length, file.length)
  assert.equal(
    saved.flatMap((p) => p.variants).length,
    file.flatMap((p) => p.variants).length,
  )
  assert.ok(saved.every((p) => !p.isPublished && p.listPrice === undefined))
  assert.deepEqual(await listProducts(), [])
})

test('re-import keeps prices, category and publish state set by hand', async () => {
  await importProducts(file)
  const { slug } = file[0]
  const manual = { listPrice: 20000, salePrice: 14000, category: 'bundles', isPublished: true }
  await Product.updateOne({ slug }, manual)
  await importProducts(file)

  const saved = await Product.findOne({ slug }).lean()
  for (const [key, value] of Object.entries(manual)) assert.equal(saved?.[key as keyof typeof manual], value)
  assert.equal((await listProducts()).length, 1)
})

test('a published product must have prices', async () => {
  await assert.rejects(new Product({ name: 'x', category: 'care', isPublished: true }).validate(), /listPrice/)
})

test('an invalid file writes nothing', async () => {
  await assert.rejects(importProducts([file[0], { ...file[1], category: 'nope' }]))
  assert.equal(await Product.countDocuments(), 0)
})
