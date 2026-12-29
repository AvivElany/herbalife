import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import { TERMS_VERSION } from '../../shared/business.ts'
import type { SessionUser } from '../../shared/roles.ts'
import { AppError } from '../lib/errors.ts'
import { hashPassword, verifyPassword } from '../lib/password.ts'
import { Order } from '../models/order.ts'
import { User, type UserDoc } from '../models/user.ts'
import { Weight } from '../models/weight.ts'
import { requireRole } from './access.ts'
import { recordAudit } from './audit.ts'

type StoredUser = UserDoc & { _id: unknown }

// רשימת שדות מפורשת: passwordHash לעולם לא יוצא מכאן
export function toSessionUser(u: StoredUser): SessionUser {
  return {
    id: String(u._id),
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    phone: u.phone ?? '',
    role: u.role,
    mustChangePassword: u.mustChangePassword,
    hasPassword: !!u.passwordHash,
  }
}

export async function register(input: { email: string; password: string; firstName: string; lastName: string }) {
  try {
    const user = await User.create({
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      passwordHash: await hashPassword(input.password),
      termsAcceptedAt: new Date(),
      termsVersion: TERMS_VERSION,
    })
    return { user: toSessionUser(user), sessionVersion: user.sessionVersion }
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new AppError(409, 'כתובת המייל כבר רשומה')
    throw error
  }
}

// גיבוב דמה, כדי שזמן התגובה לא יחשוף אם המייל קיים
const dummyHash = await hashPassword(randomBytes(16).toString('hex'))

export async function login(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase() })
  const ok = await verifyPassword(password, user?.passwordHash ?? dummyHash)
  if (!user?.passwordHash || !ok) throw new AppError(401, 'מייל או סיסמה שגויים')
  return { user: toSessionUser(user), sessionVersion: user.sessionVersion }
}

export async function findSessionUser(id: string, sessionVersion: number) {
  const user = await User.findById(id)
  return user && user.sessionVersion === sessionVersion ? toSessionUser(user) : null
}

export async function updateProfile(
  actor: SessionUser | null,
  input: { firstName: string; lastName: string; phone: string },
) {
  if (!actor) throw new AppError(401, 'נדרשת התחברות')
  await User.updateOne({ _id: actor.id }, input)
}

/** מחזיר את sessionVersion החדש: כל שאר הסשנים של המשתמש מנותקים */
export async function changeOwnPassword(
  actor: SessionUser | null,
  input: { currentPassword?: string; newPassword: string },
) {
  if (!actor) throw new AppError(401, 'נדרשת התחברות')
  const user = await User.findById(actor.id)
  if (!user) throw new AppError(401, 'נדרשת התחברות')
  if (user.passwordHash && !(await verifyPassword(input.currentPassword ?? '', user.passwordHash))) {
    throw new AppError(400, 'הסיסמה הנוכחית שגויה')
  }
  user.passwordHash = await hashPassword(input.newPassword)
  user.mustChangePassword = false
  user.sessionVersion += 1
  await user.save()
  return user.sessionVersion
}

export async function listUsers(actor: SessionUser | null) {
  requireRole(actor, 'manager')
  const users = await User.find().sort({ createdAt: -1 }).limit(500)
  return users.map((u) => ({ ...toSessionUser(u), createdAt: u.createdAt.toISOString() }))
}

async function findTarget(id: string) {
  const user = mongoose.isValidObjectId(id) ? await User.findById(id) : null
  if (!user) throw new AppError(404, 'המשתמש לא נמצא')
  return user
}

export async function removeUser(actor: SessionUser | null, id: string) {
  const me = requireRole(actor, 'developer')
  // בטרנזקציה, כדי ששתי מחיקות במקביל לא ישאירו את המערכת בלי מנהלת
  await mongoose.connection.transaction(async (session) => {
    const target = await User.findById(mongoose.isValidObjectId(id) ? id : null).session(session)
    if (!target) throw new AppError(404, 'המשתמש לא נמצא')
    if (target.role !== 'customer') {
      // נגיעה בכל בעלי התפקיד גורמת להתנגשות בין טרנזקציות מקבילות
      const peers = await User.updateMany({ role: target.role }, { $inc: { __v: 1 } }, { session })
      if (peers.matchedCount <= 1) throw new AppError(409, 'אי אפשר להסיר את המשתמש האחרון בתפקיד הזה')
    }
    await target.deleteOne({ session })
    // המידע האישי נמחק יחד עם החשבון
    await Order.deleteMany({ userId: id }, { session })
    await Weight.deleteMany({ userId: id }, { session })
    await recordAudit(me, 'user.remove', { id, email: target.email }, session)
  })
}

export async function resetPassword(actor: SessionUser | null, id: string) {
  const me = requireRole(actor, 'developer')
  if (id === me.id) throw new AppError(400, 'את הסיסמה שלך מחליפים בעמוד החשבון')
  const target = await findTarget(id)
  const temporaryPassword = randomBytes(12).toString('base64url')
  target.passwordHash = await hashPassword(temporaryPassword)
  target.mustChangePassword = true
  target.sessionVersion += 1
  await target.save()
  await recordAudit(me, 'user.reset_password', { id, email: target.email })
  return temporaryPassword
}
