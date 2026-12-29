import type { WeightEntry } from '../../shared/progress.ts'
import type { SessionUser } from '../../shared/roles.ts'
import { AppError } from '../lib/errors.ts'
import { User } from '../models/user.ts'
import { Weight } from '../models/weight.ts'
import { requireRole } from './access.ts'

// משקל הוא מידע רגיש: כל פעולה כאן היא על המשתמש המחובר בלבד

export async function getProgress(actor: SessionUser | null) {
  const me = requireRole(actor, 'customer')
  const [user, latest] = await Promise.all([
    User.findById(me.id, { goalWeight: 1, healthConsentAt: 1 }).lean(),
    Weight.find({ userId: me.id }).sort({ date: -1 }).limit(365).lean(),
  ])
  return {
    consented: !!user?.healthConsentAt,
    goal: user?.goalWeight ?? null,
    entries: latest.reverse().map(({ date, kg }): WeightEntry => ({ date, kg })),
  }
}

async function requireConsent(userId: string, consent?: boolean) {
  const user = await User.findById(userId, { healthConsentAt: 1 }).lean()
  if (user?.healthConsentAt) return
  if (!consent) throw new AppError(400, 'כדי לשמור משקל צריך לאשר את שמירת המידע')
  await User.updateOne({ _id: userId }, { healthConsentAt: new Date() })
}

export async function saveWeight(actor: SessionUser | null, { date, kg }: WeightEntry, consent?: boolean) {
  const me = requireRole(actor, 'customer')
  await requireConsent(me.id, consent)
  await Weight.updateOne({ userId: me.id, date }, { kg }, { upsert: true })
}

export async function removeWeight(actor: SessionUser | null, date: string) {
  const me = requireRole(actor, 'customer')
  await Weight.deleteOne({ userId: me.id, date })
}

export async function setGoal(actor: SessionUser | null, goal: number | null, consent?: boolean) {
  const me = requireRole(actor, 'customer')
  if (goal !== null) await requireConsent(me.id, consent)
  await User.updateOne({ _id: me.id }, goal === null ? { $unset: { goalWeight: 1 } } : { goalWeight: goal })
}

/** מוחק את כל נתוני המשקל ומבטל את ההסכמה */
export async function removeProgress(actor: SessionUser | null) {
  const me = requireRole(actor, 'customer')
  await Weight.deleteMany({ userId: me.id })
  await User.updateOne({ _id: me.id }, { $unset: { goalWeight: 1, healthConsentAt: 1 } })
}
