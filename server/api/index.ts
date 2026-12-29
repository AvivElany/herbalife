import { randomBytes } from 'node:crypto'
import { MongoStore } from 'connect-mongo'
import express, { type ErrorRequestHandler, type RequestHandler } from 'express'
import session from 'express-session'
import helmet from 'helmet'
import mongoose from 'mongoose'
import { z } from 'zod'
import { AppError } from '../lib/errors.ts'
import { findSessionUser } from '../services/users.ts'
import { adminRouter } from './admin.ts'
import { authRouter, meRouter } from './auth.ts'
import { customerRouter } from './customer.ts'
import { oauthRouter } from './oauth.ts'
import './types.ts'

const DEVELOPMENT = process.env.NODE_ENV === 'development'
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])
// Apple מחזירה את המשתמש ב-POST מדומיין שלה. שם ההגנה היא ערך state בעוגייה
const CSRF_EXEMPT = new Set(['/api/auth/apple/callback'])

const loadUser: RequestHandler = async (req, _res, next) => {
  const { userId, sessionVersion } = req.session
  if (userId) req.user = (await findSessionUser(userId, sessionVersion ?? 0)) ?? undefined
  next()
}

const checkOrigin: RequestHandler = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method) || CSRF_EXEMPT.has(req.path) || !req.path.startsWith('/api/')) return next()
  const expected = process.env.APP_ORIGIN || `${req.protocol}://${req.get('host')}`
  if (req.get('origin') !== expected) throw new AppError(403, 'הבקשה נחסמה')
  next()
}

const handleError: ErrorRequestHandler = (error, req, res, next) => {
  if (!req.path.startsWith('/api/')) return next(error)
  if (error instanceof AppError) return void res.status(error.status).json({ error: error.message })
  if (error instanceof z.ZodError) return void res.status(400).json({ error: 'פרטים לא תקינים' })
  if (error?.status === 400) return void res.status(400).json({ error: 'בקשה לא תקינה' })
  console.error(error)
  res.status(500).json({ error: 'שגיאה בשרת' })
}

/** צריך להיקרא אחרי שנוצר חיבור למסד הנתונים */
export function createApiApp() {
  const secret = process.env.SESSION_SECRET || (DEVELOPMENT ? randomBytes(32).toString('hex') : undefined)
  if (!secret) throw new Error('SESSION_SECRET is required')

  const router = express.Router()
  router.use(helmet({ contentSecurityPolicy: false }))
  router.use(
    session({
      name: 'sid',
      secret,
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({ client: mongoose.connection.getClient() as never }),
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: !DEVELOPMENT && process.env.COOKIE_SECURE !== 'false',
        maxAge: 1000 * 60 * 60 * 24 * 14,
      },
    }),
  )
  router.use(loadUser)
  router.use(checkOrigin)
  router.use('/api', express.json({ limit: '10kb' }))
  router.get('/api/health', (_req, res) => void res.json({ ok: true }))
  router.use('/api/auth', oauthRouter(), authRouter())
  router.use('/api/me', meRouter(), customerRouter())
  router.use('/api/admin', adminRouter())
  router.use('/api', () => {
    throw new AppError(404, 'לא נמצא')
  })
  router.use(handleError)
  return router
}
