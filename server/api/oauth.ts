import { decodeIdToken, generateCodeVerifier, generateState, Apple, Google } from 'arctic'
import express, { type Request, type Response } from 'express'
import { AppError } from '../lib/errors.ts'
import { providerFlags } from '../lib/oauthConfig.ts'
import { findOrCreateOAuthUser, type OAuthProfile } from '../services/oauth.ts'
import { startSession } from './types.ts'

interface IdClaims {
  sub: string
  aud: string
  email?: string
  email_verified?: boolean | string
  given_name?: string
  family_name?: string
}

const redirectUri = (provider: string) => `${process.env.APP_ORIGIN}/api/auth/${provider}/callback`

function google() {
  return new Google(process.env.GOOGLE_CLIENT_ID!, process.env.GOOGLE_CLIENT_SECRET!, redirectUri('google'))
}

function apple() {
  const pem = process.env.APPLE_PRIVATE_KEY!.replace(/\\n/g, '\n')
  const key = Buffer.from(pem.replace(/-----[^-]+-----|\s/g, ''), 'base64')
  return new Apple(
    process.env.APPLE_CLIENT_ID!,
    process.env.APPLE_TEAM_ID!,
    process.env.APPLE_KEY_ID!,
    new Uint8Array(key),
    redirectUri('apple'),
  )
}

// האסימון מגיע ישירות מהספק ב-TLS, לכן מספיק לוודא שהוא הונפק עבורנו
function readClaims(idToken: string, clientId: string) {
  const claims = decodeIdToken(idToken) as IdClaims
  if (claims.aud !== clientId) throw new AppError(403, 'אסימון לא תקין')
  return claims
}

async function finish(req: Request, res: Response, getProfile: () => Promise<OAuthProfile>) {
  try {
    const { user, sessionVersion } = await findOrCreateOAuthUser(await getProfile())
    await startSession(req, user.id, sessionVersion)
    res.redirect(303, '/he/account')
  } catch (error) {
    console.error('OAuth sign-in failed:', (error as Error).message)
    const adminOnly = error instanceof AppError && error.message.includes('ניהול')
    res.redirect(303, `/he/login?error=${adminOnly ? 'admin' : 'oauth'}`)
  }
}

export function oauthRouter() {
  const router = express.Router()

  router.get('/google', (req, res) => {
    if (!providerFlags().google) throw new AppError(404, 'לא נמצא')
    const state = generateState()
    const codeVerifier = generateCodeVerifier()
    req.session.oauth = { state, codeVerifier }
    res.redirect(google().createAuthorizationURL(state, codeVerifier, ['openid', 'email', 'profile']).href)
  })

  router.get('/google/callback', async (req, res) => {
    if (!providerFlags().google) throw new AppError(404, 'לא נמצא')
    const { code, state } = req.query
    const saved = req.session.oauth
    delete req.session.oauth
    await finish(req, res, async () => {
      if (typeof code !== 'string' || !saved || state !== saved.state) throw new AppError(400, 'state')
      const tokens = await google().validateAuthorizationCode(code, saved.codeVerifier)
      const claims = readClaims(tokens.idToken(), process.env.GOOGLE_CLIENT_ID!)
      return {
        provider: 'google',
        sub: claims.sub,
        email: claims.email ?? '',
        emailVerified: claims.email_verified === true,
        firstName: claims.given_name ?? '',
        lastName: claims.family_name ?? '',
      }
    })
  })

  // Apple חוזרת ב-POST מאתר אחר, ועוגיית הסשן (lax) לא נשלחת. לכן state בעוגייה נפרדת
  const stateCookie = { httpOnly: true, secure: true, sameSite: 'none', path: '/api/auth/apple' } as const

  router.get('/apple', (_req, res) => {
    if (!providerFlags().apple) throw new AppError(404, 'לא נמצא')
    const state = generateState()
    res.cookie('apple_state', state, { ...stateCookie, maxAge: 10 * 60 * 1000 })
    const url = apple().createAuthorizationURL(state, ['name', 'email'])
    url.searchParams.set('response_mode', 'form_post')
    res.redirect(url.href)
  })

  router.post('/apple/callback', express.urlencoded({ extended: false, limit: '10kb' }), async (req, res) => {
    if (!providerFlags().apple) throw new AppError(404, 'לא נמצא')
    const saved = /(?:^|;\s*)apple_state=([^;]+)/.exec(req.headers.cookie ?? '')?.[1]
    res.clearCookie('apple_state', stateCookie)
    await finish(req, res, async () => {
      const { code, state, user } = req.body ?? {}
      if (typeof code !== 'string' || !saved || state !== saved) throw new AppError(400, 'state')
      const tokens = await apple().validateAuthorizationCode(code)
      const claims = readClaims(tokens.idToken(), process.env.APPLE_CLIENT_ID!)
      // Apple שולחת את השם רק בהתחברות הראשונה
      const name = typeof user === 'string' ? JSON.parse(user).name : undefined
      return {
        provider: 'apple',
        sub: claims.sub,
        email: claims.email ?? '',
        emailVerified: String(claims.email_verified) === 'true',
        firstName: name?.firstName ?? '',
        lastName: name?.lastName ?? '',
      }
    })
  })

  return router
}
