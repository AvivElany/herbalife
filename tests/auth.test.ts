import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import express from 'express'
import { MongoMemoryReplSet } from 'mongodb-memory-server'
import mongoose from 'mongoose'

process.env.NODE_ENV = 'development'
process.env.AUTH_RATE_LIMIT = '1000'
let replSet: MongoMemoryReplSet
let server: ReturnType<ReturnType<typeof express>['listen']>
let base: string

before(async () => {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } })
  const { connectDb } = await import('../server/lib/db.ts')
  await connectDb(replSet.getUri('test'))
  const { createApiApp } = await import('../server/api/index.ts')
  const { User } = await import('../server/models/user.ts')
  const { hashPassword } = await import('../server/lib/password.ts')
  await User.init()
  for (const role of ['developer', 'manager'] as const) {
    await User.create({ email: `${role}@example.test`, role, passwordHash: await hashPassword(PASSWORD) })
  }
  server = express().use(createApiApp()).listen(0)
  base = `http://localhost:${(server.address() as AddressInfo).port}`
})

after(async () => {
  server.close()
  await mongoose.disconnect()
  await replSet.stop()
})

const PASSWORD = 'test-password-123'

interface ListedUser {
  id: string
  email: string
}
interface Body {
  user: ListedUser & { role: string; hasPassword: boolean }
  users: ListedUser[]
  entries: { action: string }[]
  temporaryPassword: string
}

function client() {
  let cookie = ''
  return async (method: string, path: string, body?: unknown, origin = base) => {
    const res = await fetch(base + path, {
      method,
      headers: { cookie, origin, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    const set = res.headers.get('set-cookie')
    if (set) cookie = set.split(';')[0]
    return { status: res.status, data: (res.status === 204 ? null : await res.json()) as Body }
  }
}

async function signedIn(email: string, password = PASSWORD) {
  const call = client()
  assert.equal((await call('POST', '/api/auth/login', { email, password })).status, 200)
  return call
}

const newCustomer = (email: string) => ({ email, password: PASSWORD, firstName: 'דנה', lastName: 'כהן', acceptTerms: true })

test('register creates a customer and never returns the hash', async () => {
  const call = client()
  const res = await call('POST', '/api/auth/register', newCustomer('a@example.test'))
  assert.equal(res.status, 201)
  assert.equal(res.data.user.role, 'customer')
  assert.equal('passwordHash' in res.data.user, false)
  assert.equal((await call('GET', '/api/me')).data.user.email, 'a@example.test')
})

test('register rejects a role field and duplicate emails', async () => {
  const call = client()
  assert.equal((await call('POST', '/api/auth/register', { ...newCustomer('b@example.test'), role: 'developer' })).status, 400)
  assert.equal((await call('POST', '/api/auth/register', newCustomer('a@example.test'))).status, 409)
})

test('query operators are not accepted as credentials', async () => {
  const res = await client()('POST', '/api/auth/login', { email: { $ne: null }, password: PASSWORD })
  assert.equal(res.status, 400)
})

test('requests from another origin are blocked', async () => {
  const res = await client()('POST', '/api/auth/login', { email: 'a@example.test', password: PASSWORD }, 'https://evil.example')
  assert.equal(res.status, 403)
})

test('admin routes per role', async () => {
  const anonymous = client()
  const customer = await signedIn('a@example.test')
  const manager = await signedIn('manager@example.test')
  const developer = await signedIn('developer@example.test')

  for (const [call, users, audit] of [
    [anonymous, 401, 401],
    [customer, 403, 403],
    [manager, 200, 403],
    [developer, 200, 200],
  ] as const) {
    assert.equal((await call('GET', '/api/admin/users')).status, users)
    assert.equal((await call('GET', '/api/admin/audit-log')).status, audit)
  }

  const list = (await developer('GET', '/api/admin/users')).data.users
  const target = list.find((u: ListedUser) => u.email === 'a@example.test')!.id
  for (const call of [anonymous, customer, manager]) {
    assert.ok([401, 403].includes((await call('DELETE', `/api/admin/users/${target}`)).status))
    assert.ok([401, 403].includes((await call('POST', `/api/admin/users/${target}/reset-password`)).status))
  }
})

test('password reset ends old sessions and forces a change', async () => {
  const manager = await signedIn('manager@example.test')
  const developer = await signedIn('developer@example.test')
  const id = (await manager('GET', '/api/me')).data.user.id

  const reset = await developer('POST', `/api/admin/users/${id}/reset-password`)
  assert.equal(reset.status, 200)
  assert.equal((await manager('GET', '/api/me')).data.user, null)

  const again = await signedIn('manager@example.test', reset.data.temporaryPassword)
  assert.equal((await again('GET', '/api/admin/users')).status, 403)
  const changed = await again('PATCH', '/api/me/password', {
    currentPassword: reset.data.temporaryPassword,
    newPassword: 'another-password-456',
  })
  assert.equal(changed.status, 204)
  assert.equal((await again('GET', '/api/admin/users')).status, 200)
})

test('the last developer cannot be removed; removal is audited', async () => {
  const developer = await signedIn('developer@example.test')
  const list = (await developer('GET', '/api/admin/users')).data.users
  const idOf = (email: string) => list.find((u: ListedUser) => u.email === email)!.id

  assert.equal((await developer('DELETE', `/api/admin/users/${idOf('developer@example.test')}`)).status, 409)
  assert.equal((await developer('DELETE', `/api/admin/users/${idOf('manager@example.test')}`)).status, 409)
  const customer = await signedIn('a@example.test')
  assert.equal((await developer('DELETE', `/api/admin/users/${idOf('a@example.test')}`)).status, 204)
  assert.equal((await customer('GET', '/api/me')).data.user, null)

  const actions = (await developer('GET', '/api/admin/audit-log')).data.entries.map((e: { action: string }) => e.action)
  assert.ok(actions.includes('user.remove') && actions.includes('user.reset_password'))
})

test('OAuth sign-in cannot take over accounts', async () => {
  const { findOrCreateOAuthUser } = await import('../server/services/oauth.ts')
  const profile = { provider: 'google' as const, emailVerified: true, firstName: 'x', lastName: 'y' }

  // מי שנרשם עם מייל שלא אומת מאבד את הסיסמה כשבעל המייל נכנס דרך גוגל
  await client()('POST', '/api/auth/register', newCustomer('victim@example.test'))
  const linked = await findOrCreateOAuthUser({ ...profile, sub: 'g-1', email: 'victim@example.test' })
  assert.equal(linked.user.hasPassword, false)
  assert.equal((await client()('POST', '/api/auth/login', { email: 'victim@example.test', password: PASSWORD })).status, 401)

  await assert.rejects(findOrCreateOAuthUser({ ...profile, sub: 'g-2', email: 'developer@example.test' }), { status: 403 })
  await assert.rejects(findOrCreateOAuthUser({ ...profile, sub: 'g-3', email: 'n@example.test', emailVerified: false }), { status: 403 })

  const created = await findOrCreateOAuthUser({ ...profile, sub: 'g-4', email: 'new@example.test' })
  const same = await findOrCreateOAuthUser({ ...profile, sub: 'g-4', email: 'changed@example.test' })
  assert.equal(same.user.id, created.user.id)
})

test('profile update and logout', async () => {
  const call = client()
  await call('POST', '/api/auth/register', newCustomer('p@example.test'))
  const profile = { firstName: 'נועה', lastName: 'לוי', phone: '0500000000' }
  assert.equal((await call('PATCH', '/api/me', profile)).status, 204)
  assert.equal((await call('PATCH', '/api/me', { ...profile, role: 'developer' })).status, 400)
  const { user } = (await call('GET', '/api/me')).data
  assert.equal(user.role, 'customer')
  assert.equal((await client()('PATCH', '/api/me', profile)).status, 401)
  assert.equal((await call('POST', '/api/auth/logout')).status, 204)
  assert.equal((await call('GET', '/api/me')).data.user, null)
})

test('the cart is saved per account', async () => {
  const guest = client()
  assert.equal((await guest('GET', '/api/me/cart')).status, 401)

  const call = client()
  const { data } = await call('POST', '/api/auth/register', newCustomer('cart@example.test'))
  const userId = data.user.id
  const items = { 'aaaaaaaaaaaaaaaaaaaaaaaa|וניל': 2, bbbbbbbbbbbbbbbbbbbbbbbb: 1 }
  assert.equal((await call('PUT', '/api/me/cart', { userId, items })).status, 204)
  assert.deepEqual(((await call('GET', '/api/me/cart')).data as unknown as { items: unknown }).items, items)

  assert.equal((await call('PUT', '/api/me/cart', { userId: 'someone-else', items })).status, 409)
  assert.equal((await call('PUT', '/api/me/cart', { userId, items: { nope: 1 } })).status, 400)
  assert.equal((await call('PUT', '/api/me/cart', { userId, items: { bbbbbbbbbbbbbbbbbbbbbbbb: 100 } })).status, 400)
})
