import mongoose from 'mongoose'
import type { Role } from '../../shared/roles.ts'

export type Provider = 'google' | 'apple'

export interface UserDoc {
  email: string
  passwordHash?: string
  emailVerifiedAt?: Date
  identities: { provider: Provider; sub: string }[]
  role: Role
  firstName: string
  lastName: string
  phone?: string
  mustChangePassword: boolean
  sessionVersion: number
  termsAcceptedAt?: Date
  termsVersion?: string
  cart: { key: string; qty: number }[]
  restockReminders?: boolean
  /** הסכמה לשמירת נתוני משקל */
  healthConsentAt?: Date
  goalWeight?: number
  createdAt: Date
}

const schema = new mongoose.Schema<UserDoc>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: String,
    emailVerifiedAt: Date,
    identities: [{ _id: false, provider: String, sub: String }],
    role: { type: String, enum: ['customer', 'manager', 'developer'], default: 'customer' },
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    phone: String,
    mustChangePassword: { type: Boolean, default: false },
    sessionVersion: { type: Number, default: 0 },
    termsAcceptedAt: Date,
    termsVersion: String,
    cart: [{ _id: false, key: String, qty: Number }],
    restockReminders: Boolean,
    healthConsentAt: Date,
    goalWeight: Number,
  },
  { timestamps: true },
)
schema.index(
  { 'identities.provider': 1, 'identities.sub': 1 },
  { unique: true, partialFilterExpression: { 'identities.sub': { $exists: true } } },
)

export const User: mongoose.Model<UserDoc> = mongoose.models.User ?? mongoose.model<UserDoc>('User', schema)
