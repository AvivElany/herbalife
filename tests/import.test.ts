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
const file = JSON.parse(await readFile(new URL('../data/products-priced.json', import.meta.url), 'utf8')) as {
  slug: string
  fullPrice: number
  flavors: { name: string }[]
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

test('imports the whole catalog with its publish state, and re-import creates no duplicates', async () => {
  assert.deepEqual(await importProducts(file), { created: file.length, updated: 0 })
  assert.deepEqual(await importProducts(file), { created: 0, updated: file.length })

  const saved = await Product.find().lean()
  assert.equal(saved.length, file.length)
  assert.equal(
    saved.flatMap((p) => p.flavors).length,
    file.flatMap((p) => p.flavors).length,
  )
  assert.ok(saved.every((p) => p.isPublished && p.salePrice! >= p.fullPrice! * 0.7 && p.salePrice! < p.fullPrice! * 0.7 + 1))
  for (const { slug, fullPrice } of file) assert.equal(saved.find((p) => p.slug === slug)?.fullPrice, fullPrice)
  assert.equal((await listProducts()).length, file.length)
})

const withoutSale = () => file.map((p) => ({ ...p, salePrice: '' }))

test('re-import keeps a sale price missing from the file, category and publish state set by hand', async () => {
  await importProducts(withoutSale())
  const { slug } = file[0]
  const manual = { salePrice: 140, category: 'bundles', isPublished: true }
  await Product.updateOne({ slug }, { ...manual, 'flavors.0.isRecommended': true })
  await importProducts(withoutSale())

  const saved = await Product.findOne({ slug }).lean()
  for (const [key, value] of Object.entries(manual)) assert.equal(saved?.[key as keyof typeof manual], value)
  assert.equal(saved?.flavors[0]?.isRecommended, true)
  assert.equal((await listProducts()).length, file.length)
})

test('a published product without a sale price is listed at its full price', async () => {
  await importProducts(withoutSale())
  const { slug, fullPrice } = file[0]
  const { name } = (await Product.findOne({ slug }).lean())!
  const listed = (await listProducts()).find((p) => p.name === name)
  assert.equal(listed?.fullPrice, fullPrice)
  assert.equal(listed?.salePrice, undefined)
})

test('a published product must have a full price', async () => {
  await assert.rejects(new Product({ name: 'x', category: 'care', isPublished: true }).validate(), /fullPrice/)
})

test('an invalid file writes nothing', async () => {
  await assert.rejects(importProducts([file[0], { ...file[1], category: 'nope' }]))
  assert.equal(await Product.countDocuments(), 0)
})
