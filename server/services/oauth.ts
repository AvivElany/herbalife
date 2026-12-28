import { TERMS_VERSION } from '../../shared/business.ts'
import type { Provider } from '../models/user.ts'
import { User } from '../models/user.ts'
import { AppError } from '../lib/errors.ts'
import { toSessionUser } from './users.ts'

export interface OAuthProfile {
  provider: Provider
  sub: string
  email: string
  emailVerified: boolean
  firstName: string
  lastName: string
}

export async function findOrCreateOAuthUser(profile: OAuthProfile) {
  const identity = { provider: profile.provider, sub: profile.sub }
  let user = await User.findOne({ 'identities.provider': profile.provider, 'identities.sub': profile.sub })

  if (!user) {
    if (!profile.email || !profile.emailVerified) throw new AppError(403, 'כתובת המייל לא אומתה אצל הספק')
    user = await User.findOne({ email: profile.email.toLowerCase() })

    if (!user) {
      user = await User.create({
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        identities: [identity],
        emailVerifiedAt: new Date(),
        termsAcceptedAt: new Date(), // ההסכמה מוצגת ליד כפתורי הכניסה
        termsVersion: TERMS_VERSION,
      })
    } else {
      if (user.role !== 'customer') throw new AppError(403, 'חשבון ניהול מתחבר בסיסמה בלבד')
      // המייל מעולם לא אומת, ולכן ייתכן שמישהו אחר הגדיר את הסיסמה
      if (!user.emailVerifiedAt) {
        user.passwordHash = undefined
        user.sessionVersion += 1
      }
      user.emailVerifiedAt = new Date()
      user.identities.push(identity)
      await user.save()
    }
  }

  return { user: toSessionUser(user), sessionVersion: user.sessionVersion }
}
