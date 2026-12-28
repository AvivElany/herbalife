import { hasRole, type Role, type SessionUser } from '../../shared/roles.ts'
import { AppError } from '../lib/errors.ts'

// כל service שדורש הרשאה עובר דרך כאן, גם כשהקריאה מגיעה מ-loader
export function requireRole(actor: SessionUser | null | undefined, min: Role): SessionUser {
  if (!actor) throw new AppError(401, 'נדרשת התחברות')
  if (actor.mustChangePassword) throw new AppError(403, 'יש להחליף סיסמה לפני שממשיכים')
  if (!hasRole(actor, min)) throw new AppError(403, 'אין הרשאה')
  return actor
}
