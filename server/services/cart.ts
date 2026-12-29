import type { SessionUser } from '../../shared/roles.ts'
import { AppError } from '../lib/errors.ts'
import { User } from '../models/user.ts'

/** מפתח שורה (מוצר, ואולי טעם) וכמות */
export type CartItems = Record<string, number>

export async function getCart(actor: SessionUser | null): Promise<CartItems> {
  if (!actor) throw new AppError(401, 'נדרשת התחברות')
  const user = await User.findById(actor.id, { cart: 1 }).lean()
  return Object.fromEntries((user?.cart ?? []).map(({ key, qty }) => [key, qty]))
}

export async function saveCart(actor: SessionUser | null, userId: string, items: CartItems) {
  if (!actor) throw new AppError(401, 'נדרשת התחברות')
  // לשונית ישנה של משתמש אחר לא תדרוס את הסל של מי שמחובר עכשיו
  if (actor.id !== userId) throw new AppError(409, 'המשתמש המחובר השתנה')
  await User.updateOne({ _id: actor.id }, { cart: Object.entries(items).map(([key, qty]) => ({ key, qty })) })
}
