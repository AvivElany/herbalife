// הזמנות, מעקב משקל, תזכורות וחיפוש מוצרים
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import express from 'express'
import { MongoMemoryReplSet } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import { searchProducts, type ProductCardData } from '../shared/catalog.ts'
import { dueForRestock, type Order } from '../shared/orders.ts'

process.env.NODE_ENV = 'development'
process.env.AUTH_RATE_LIMIT = '1000'
const PASSWORD = 'test-password-123'
let replSet: MongoMemoryReplSet
let server: ReturnType<ReturnType<typeof express>['listen']>
let base: string
let productId: string

before(async () => {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } })
  const { connectDb } = await import('../server/lib/db.ts')
  await connectDb(replSet.getUri('features'))
  const { createApiApp } = await import('../server/api/index.ts')
  const { User } = await import('../server/models/user.ts')
  const { Product } = await import('../server/models/catalog.ts')
  const { Weight } = await import('../server/models/weight.ts')
  const { Order: OrderModel } = await import('../server/models/order.ts')
  const { hashPassword } = await import('../server/lib/password.ts')
  await Promise.all([User.init(), Weight.init(), OrderModel.init()])
  await User.create({ email: 'developer@example.test', role: 'developer', passwordHash: await hashPassword(PASSWORD) })
  const product = await Product.create({
    name: 'שייק', category: 'shakes', fullPrice: 200, salePrice: 140, isPublished: true, flavors: [{ name: 'וניל' }],
  })
  productId = String(product._id)
  server = express().use(createApiApp()).listen(0)
  base = `http://localhost:${(server.address() as AddressInfo).port}`
})

after(async () => {
  server.close()
  await mongoose.disconnect()
  await replSet.stop()
})

function client() {
  let cookie = ''
  return async (method: string, path: string, body?: unknown) => {
    const res = await fetch(base + path, {
      method,
      headers: { cookie, origin: base, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    const set = res.headers.get('set-cookie')
    if (set) cookie = set.split(';')[0]!
    return { status: res.status, data: res.status === 204 ? null : await res.json() }
  }
}

async function customer(email: string) {
  const call = client()
  const res = await call('POST', '/api/auth/register', { email, password: PASSWORD, firstName: 'דנה', lastName: 'כהן', acceptTerms: true })
  assert.equal(res.status, 201)
  return { call, id: res.data.user.id as string }
}

const models = async () => ({
  Order: (await import('../server/models/order.ts')).Order,
  Weight: (await import('../server/models/weight.ts')).Weight,
})

test('a guest cannot save orders or weight', async () => {
  const guest = client()
  assert.equal((await guest('POST', '/api/me/orders', { items: { [productId]: 1 } })).status, 401)
  assert.equal((await guest('PUT', '/api/me/weights', { date: '2026-01-01', kg: 70, consent: true })).status, 401)
})

test('order prices come from the catalog, and a repeated click is not saved twice', async () => {
  const { Order } = await models()
  const { call, id } = await customer('orders@example.test')
  const items = { [`${productId}|וניל`]: 2 }
  assert.equal((await call('POST', '/api/me/orders', { items })).status, 204)
  assert.equal((await call('POST', '/api/me/orders', { items })).status, 204)
  const saved = await Order.find({ userId: id }).lean()
  assert.equal(saved.length, 1)
  assert.equal(saved[0]!.total, 305) // 280 + משלוח 25
  assert.equal((await call('POST', '/api/me/orders', { items, total: 1 })).status, 400)
  assert.equal((await call('POST', '/api/me/orders', { items: { [`${productId}|אין כזה`]: 1 } })).status, 400)

  const other = await customer('other@example.test')
  assert.equal((await other.call('DELETE', `/api/me/orders/${saved[0]!._id}`)).status, 404)
  assert.equal((await call('DELETE', `/api/me/orders/${saved[0]!._id}`)).status, 204)
})

test('weight needs consent, one entry a day, and can be deleted', async () => {
  const { Weight } = await models()
  const { call, id } = await customer('weight@example.test')
  assert.equal((await call('PUT', '/api/me/weights', { date: '2026-01-01', kg: 70 })).status, 400)
  assert.equal((await call('PUT', '/api/me/weights', { date: '2026-01-01', kg: 70, consent: true })).status, 204)
  assert.equal((await call('PUT', '/api/me/weights', { date: '2026-01-01', kg: 69 })).status, 204)
  assert.equal((await call('PUT', '/api/me/weights', { date: '2999-01-01', kg: 69 })).status, 400)
  assert.deepEqual((await Weight.find({ userId: id }).lean()).map((w) => w.kg), [69])
  assert.equal((await call('DELETE', '/api/me/weights')).status, 204)
  assert.equal(await Weight.countDocuments({ userId: id }), 0)
  // אחרי מחיקה צריך לאשר שוב
  assert.equal((await call('PUT', '/api/me/weight-goal', { goal: 65 })).status, 400)
})

test('removing a user removes their orders and weight', async () => {
  const { Order, Weight } = await models()
  const { call, id } = await customer('leaving@example.test')
  await call('POST', '/api/me/orders', { items: { [productId]: 1 } })
  await call('PUT', '/api/me/weights', { date: '2026-01-01', kg: 70, consent: true })
  const developer = client()
  await developer('POST', '/api/auth/login', { email: 'developer@example.test', password: PASSWORD })
  assert.equal((await developer('DELETE', `/api/admin/users/${id}`)).status, 204)
  assert.equal(await Order.countDocuments({ userId: id }), 0)
  assert.equal(await Weight.countDocuments({ userId: id }), 0)
})

test('restock reminders follow the latest order of each product', () => {
  const day = 24 * 60 * 60 * 1000
  const now = Date.parse('2026-06-01')
  const item = { productId: 'a', flavor: '', name: 'שייק', category: 'shakes' as const, qty: 1, unitPrice: 1 }
  const order = (daysAgo: number, items: Order['items']): Order => ({
    id: String(daysAgo), createdAt: new Date(now - daysAgo * day).toISOString(), items, shipping: 0, total: 0,
  })
  assert.equal(dueForRestock([order(24, [item])], now).length, 0)
  assert.equal(dueForRestock([order(25, [item])], now).length, 1)
  assert.equal(dueForRestock([order(25, [{ ...item, qty: 2 }])], now).length, 0)
  assert.equal(dueForRestock([order(1, [item]), order(60, [item])], now).length, 0)
  assert.equal(dueForRestock([order(90, [{ ...item, category: 'bottles' }])], now).length, 0)
})

test('products are searched by name and flavor, and sorted by price', () => {
  const product = (name: string, fullPrice: number, flavors: string[] = []): ProductCardData => ({
    id: name, name, summary: '', category: 'shakes', fullPrice, isSample: false,
    flavors: flavors.map((f) => ({ name: f, isRecommended: false })),
  })
  const all = [product('שייק', 200, ['וניל', 'שוקולד']), product('תה', 100), product('Aloe', 150)]
  const names = (options: Parameters<typeof searchProducts>[1]) => searchProducts(all, options).map((p) => p.name)
  assert.deepEqual(names({ q: 'שוקו' }), ['שייק'])
  assert.deepEqual(names({ q: 'שייק וניל' }), ['שייק'])
  assert.deepEqual(names({ q: 'aloe' }), ['Aloe'])
  assert.deepEqual(names({ flavor: 'וניל' }), ['שייק'])
  assert.deepEqual(names({ sort: 'price-asc' }), ['תה', 'Aloe', 'שייק'])
  assert.deepEqual(names({ sort: 'price-desc' }), ['שייק', 'Aloe', 'תה'])
})
