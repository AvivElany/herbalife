// בודק את ה-build: להריץ קודם npm run build
import assert from 'node:assert/strict'
import { spawn, type ChildProcess } from 'node:child_process'
import { after, before, test } from 'node:test'
import mongoose from 'mongoose'
import { MongoMemoryReplSet } from 'mongodb-memory-server'

const PORT = 3911
const base = `http://localhost:${PORT}`
const PASSWORD = 'test-password-123'
let replSet: MongoMemoryReplSet
let server: ChildProcess

before(async () => {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } })
  server = spawn(process.execPath, ['server.js'], {
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: String(PORT),
      MONGODB_URI: replSet.getUri('ssr'),
      SESSION_SECRET: 'test-only-secret',
      COOKIE_SECURE: 'false',
      APP_ORIGIN: '',
      SEED_DEVELOPER_EMAIL: 'developer@example.test',
      SEED_DEVELOPER_PASSWORD: PASSWORD,
      SEED_MANAGER_EMAIL: 'manager@example.test',
      SEED_MANAGER_PASSWORD: PASSWORD,
    },
    stdio: ['ignore', 'inherit', 'inherit'],
  })
  for (let i = 0; i < 100; i++) {
    if (await fetch(`${base}/api/health`).then((r) => r.ok, () => false)) return
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error('server did not start')
})

after(async () => {
  server.kill()
  await replSet.stop()
})

async function signIn(path: string, body: unknown) {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { origin: base, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  assert.ok(res.ok, `${path} ${res.status}`)
  return res.headers.get('set-cookie')!.split(';')[0]
}

const page = (path: string, cookie = '') => fetch(base + path, { headers: { cookie }, redirect: 'manual' })

test('pages are rendered on the server, in Hebrew, right to left', async () => {
  const res = await page('/he')
  const html = await res.text()
  assert.equal(res.status, 200)
  assert.match(html, /<html lang="he" dir="rtl">/)
  assert.match(html, /<h1>תזונה מאוזנת <em>עם ליווי אישי<\/em><\/h1>/)
  assert.equal((await page('/')).headers.get('location'), '/he')
  assert.equal((await page('/xx')).status, 404)
  assert.equal((await page('/he/nothing')).status, 404)
})

test('legal pages and the cancellation link are served from the home page', async () => {
  // בשרת הבדיקות אין מוצרי הדגמה, ולכן מוסיפים אחד
  const db = await mongoose.createConnection(replSet.getUri('ssr')).asPromise()
  await db.collection('products').insertOne({ name: 'מוצר לבדיקה', category: 'shakes', fullPrice: 200, salePrice: 100, isPublished: true, isRecommended: true })
  await db.close()
  const home = await (await page('/he')).text()
  for (const path of ['cancel', 'accessibility', 'privacy', 'terms', 'shipping-returns']) {
    assert.match(home, new RegExp(`href="/he/${path}"`), path)
    assert.equal((await page(`/he/${path}`)).status, 200, path)
  }
  for (const path of ['products', 'articles', 'recommendations', 'calculator', 'faq', 'contact']) assert.equal((await page(`/he/${path}`)).status, 200, path)
  assert.equal((await page('/he/articles/none')).status, 404)
  assert.equal((await page('/he')).headers.get('x-robots-tag'), 'noindex, nofollow')
})

test('loaders enforce roles', async () => {
  const customer = await signIn('/api/auth/register', {
    email: 'c@example.test',
    password: PASSWORD,
    firstName: 'דנה',
    lastName: 'כהן',
    acceptTerms: true,
  })
  const manager = await signIn('/api/auth/login', { email: 'manager@example.test', password: PASSWORD })
  for (const path of ['/he/orders', '/he/progress']) {
    assert.equal((await page(path)).status, 302, path)
    assert.equal((await page(path, customer)).status, 200, path)
  }
  const developer = await signIn('/api/auth/login', { email: 'developer@example.test', password: PASSWORD })

  for (const [cookie, users, audit] of [
    ['', 302, 302],
    [customer, 403, 403],
    [manager, 200, 403],
    [developer, 200, 200],
  ] as const) {
    for (const [path, expected] of [['/he/admin/users', users], ['/he/admin/audit', audit]] as const) {
      const res = await page(path, cookie)
      assert.equal(res.status, expected, path)
      const html = await res.text()
      if (expected !== 200) assert.doesNotMatch(html, /developer@example\.test/)
      assert.doesNotMatch(html, /passwordHash/)
      // נתיב הנתונים שהדפדפן קורא בניווט פנימי חייב להיות מוגן באותה מידה
      const raw = await (await page(`${path}.data`, cookie)).text()
      if (expected !== 200) assert.doesNotMatch(raw, /manager@example\.test.*developer@example\.test/s)
      assert.doesNotMatch(raw, /passwordHash/)
    }
  }
})

test('the layer order is declared by the first stylesheet, on every page', async () => {
  for (const path of ['/he', '/he/login', '/he/products']) {
    const html = await (await page(path)).text()
    const first = html.match(/<link rel="stylesheet" href="([^"]+\.css)"/)?.[1]
    assert.ok(first, path)
    const css = await (await page(first)).text()
    const base = css.indexOf('@layer base')
    const components = css.indexOf('@layer components')
    // הבסיס חייב להיות מוכרז לפני הקומפוננטות
    assert.ok(base >= 0 && (components === -1 || base < components), path)
  }
})

test('recommended products open a dialog, and the cart page renders', async () => {
  const home = await (await page('/he')).text()
  assert.match(home, /class="card-open"/)
  const cart = await page('/he/cart')
  assert.equal(cart.status, 200)
  assert.match(await cart.text(), /סל הקניות/)
})

test('the products page shows up to 16 products, with category filter', async () => {
  const db = await mongoose.createConnection(replSet.getUri('ssr')).asPromise()
  await db.collection('products').insertMany(
    Array.from({ length: 17 }, (_, i) => ({ name: `פריט ${i}`, category: 'care', fullPrice: 10, flavors: [], isPublished: true })),
  )
  await db.close()
  const count = async (query: string) => (await (await page(`/he/products${query}`)).text()).match(/class="card-open"/g)?.length
  assert.equal(await count(''), 16)
  assert.equal(await count('?page=2'), 2)
  assert.equal(await count('?page=99'), 2)
  assert.equal(await count('?category=care&page=2'), 1)
  assert.match(await (await page('/he/products')).text(), /מחיר יעודכן בהמשך/)
})
