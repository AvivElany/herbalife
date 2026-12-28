import mongoose from 'mongoose'

export interface AuditLogDoc {
  actorId: string
  actorEmail: string
  action: string
  targetId?: string
  targetEmail?: string
  at: Date
}

const schema = new mongoose.Schema<AuditLogDoc>({
  actorId: { type: String, required: true },
  actorEmail: { type: String, required: true },
  action: { type: String, required: true },
  targetId: String,
  targetEmail: String,
  at: { type: Date, default: Date.now },
})

export const AuditLog: mongoose.Model<AuditLogDoc> =
  mongoose.models.AuditLog ?? mongoose.model<AuditLogDoc>('AuditLog', schema)
