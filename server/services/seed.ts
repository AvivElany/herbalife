import type { Role } from '../../shared/roles.ts'
import { hashPassword } from '../lib/password.ts'
import { User } from '../models/user.ts'

const ACCOUNTS: { role: Role; prefix: string; firstName: string }[] = [
  { role: 'developer', prefix: 'SEED_DEVELOPER', firstName: 'אחראי פיתוח' },
  { role: 'manager', prefix: 'SEED_MANAGER', firstName: 'אבישי' },
]

// יוצר את חשבונות הניהול רק אם אינם קיימים. לא משנה חשבון קיים
export async function seedFromEnv() {
  for (const { role, prefix, firstName } of ACCOUNTS) {
    const email = process.env[`${prefix}_EMAIL`]?.toLowerCase()
    const password = process.env[`${prefix}_PASSWORD`]
    if (!email || !password || (await User.exists({ email }))) continue
    if (password.length < 10) throw new Error(`${prefix}_PASSWORD must have at least 10 characters`)
    await User.create({ email, role, firstName, passwordHash: await hashPassword(password) })
    console.log(`Created ${role} account`)
  }
}
