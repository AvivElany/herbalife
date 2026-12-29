// בודק את הסנכרון בצד הדפדפן, עם אחסון ושרת מדומים
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { addToCart, syncCart, type Cart } from '../app/lib/cart.ts'

const storage = new Map<string, string>()
let server: Cart = {}
let online = true

Object.assign(globalThis, {
  window: new EventTarget(),
  localStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
  },
  fetch: async (_url: string, init?: { method: string; body: string }) => {
    if (!online) throw new Error('offline')
    if (init?.method === 'PUT') server = JSON.parse(init.body).items
    return { ok: true, json: async () => ({ items: server }) }
  },
})

const local = () => JSON.parse(storage.get('cart') ?? '{}') as Cart
const settle = () => new Promise((resolve) => setTimeout(resolve, 20))

beforeEach(async () => {
  online = true
  await syncCart(null)
  storage.clear()
  server = {}
})

test('a guest cart stays in the browser', async () => {
  await syncCart(null)
  addToCart('a', 2)
  await settle()
  assert.deepEqual(local(), { a: 2 })
  assert.deepEqual(server, {})
})

test('signing in merges the guest cart without doubling, and signing out clears it', async () => {
  server = { a: 1, b: 3 }
  addToCart('a', 2)
  await syncCart('user1')
  assert.deepEqual(server, { a: 2, b: 3 })
  assert.deepEqual(local(), { a: 2, b: 3 })
  await syncCart('user1')
  assert.deepEqual(local(), { a: 2, b: 3 })
  await syncCart(null)
  assert.deepEqual(local(), {})
  assert.deepEqual(server, { a: 2, b: 3 })
})

test('changes are saved to the account, and a change from another device is loaded', async () => {
  await syncCart('user1')
  addToCart('a', 1)
  await settle()
  assert.deepEqual(server, { a: 1 })
  server = { c: 4 }
  await syncCart('user1')
  assert.deepEqual(local(), { c: 4 })
})

test('a change made offline is sent on the next load', async () => {
  await syncCart('user1')
  online = false
  addToCart('a', 1)
  await settle()
  online = true
  await syncCart('user1')
  assert.deepEqual(server, { a: 1 })
  assert.deepEqual(local(), { a: 1 })
})

test('another user does not get the previous cart', async () => {
  await syncCart('user1')
  addToCart('a', 1)
  await settle()
  server = {}
  await syncCart('user2')
  assert.deepEqual(local(), {})
  assert.deepEqual(server, {})
})
