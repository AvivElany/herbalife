import type { Request } from 'express'
import type { SessionUser } from '../../shared/roles.ts'

declare module 'express-session' {
  interface SessionData {
    userId: string
    sessionVersion: number
    oauth: { state: string; codeVerifier: string }
  }
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser
    }
  }
}

/** מזהה סשן חדש בכל התחברות */
export function startSession(req: Request, userId: string, sessionVersion: number) {
  return new Promise<void>((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error)
      req.session.userId = userId
      req.session.sessionVersion = sessionVersion
      req.session.save((saveError) => (saveError ? reject(saveError) : resolve()))
    })
  })
}
