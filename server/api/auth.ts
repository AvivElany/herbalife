import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { getCart, saveCart } from '../services/cart.ts'
import * as users from '../services/users.ts'
import { startSession } from './types.ts'

const password = z.string().min(10).max(200)
const name = z.string().trim().min(1).max(60)
const email = z.email().max(200)

const registerBody = z.strictObject({ email, password, firstName: name, lastName: name, acceptTerms: z.literal(true) })
const loginBody = z.strictObject({ email, password: z.string().min(1).max(200) })
const profileBody = z.strictObject({ firstName: name, lastName: name, phone: z.string().trim().max(20) })
const passwordBody = z.strictObject({ currentPassword: z.string().max(200).optional(), newPassword: password })
const cartBody = z.strictObject({
  userId: z.string(),
  items: z
    .record(z.string().regex(/^[a-f0-9]{24}(\|.{1,60})?$/), z.number().int().min(1).max(99))
    .refine((items) => Object.keys(items).length <= 100),
})

export function authRouter() {
  const router = express.Router()
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    // הבדיקות מתחברות הרבה יותר ממשתמש אמיתי
    limit: Number(process.env.AUTH_RATE_LIMIT) || 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות' },
  })

  router.post('/register', limiter, async (req, res) => {
    const { user, sessionVersion } = await users.register(registerBody.parse(req.body))
    await startSession(req, user.id, sessionVersion)
    res.status(201).json({ user })
  })

  router.post('/login', limiter, async (req, res) => {
    const body = loginBody.parse(req.body)
    const { user, sessionVersion } = await users.login(body.email, body.password)
    await startSession(req, user.id, sessionVersion)
    res.json({ user })
  })

  router.post('/logout', (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error)
      res.clearCookie('sid').status(204).end()
    })
  })

  return router
}

export function meRouter() {
  const router = express.Router()

  router.get('/', (req, res) => void res.json({ user: req.user ?? null }))

  router.patch('/', async (req, res) => {
    await users.updateProfile(req.user ?? null, profileBody.parse(req.body))
    res.status(204).end()
  })

  router.get('/cart', async (req, res) => {
    res.set('Cache-Control', 'no-store').json({ items: await getCart(req.user ?? null) })
  })

  router.put('/cart', async (req, res) => {
    const { userId, items } = cartBody.parse(req.body)
    await saveCart(req.user ?? null, userId, items)
    res.status(204).end()
  })

  router.patch('/password', async (req, res) => {
    const version = await users.changeOwnPassword(req.user ?? null, passwordBody.parse(req.body))
    await startSession(req, req.user!.id, version)
    res.status(204).end()
  })

  return router
}
