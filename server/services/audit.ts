import type { ClientSession } from 'mongoose'
import type { SessionUser } from '../../shared/roles.ts'
import { AuditLog } from '../models/auditLog.ts'
import { requireRole } from './access.ts'

export async function recordAudit(
  actor: SessionUser,
  action: string,
  target?: { id: string; email: string },
  session?: ClientSession,
) {
  const entry = new AuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action,
    targetId: target?.id,
    targetEmail: target?.email,
  })
  await entry.save({ session })
}

export async function listAudit(actor: SessionUser | null) {
  requireRole(actor, 'developer')
  const entries = await AuditLog.find().sort({ at: -1 }).limit(200).lean()
  return entries.map((e) => ({
    id: String(e._id),
    actorEmail: e.actorEmail,
    action: e.action,
    targetEmail: e.targetEmail ?? '',
    at: e.at.toISOString(),
  }))
}
