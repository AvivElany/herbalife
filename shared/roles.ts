export const ROLES = ['customer', 'manager', 'developer'] as const
export type Role = (typeof ROLES)[number]

const RANK: Record<Role, number> = { customer: 0, manager: 1, developer: 2 }

export function hasRole(user: { role: Role } | null | undefined, min: Role) {
  return !!user && RANK[user.role] >= RANK[min]
}

export interface SessionUser {
  id: string
  email: string
  firstName: string
  lastName: string
  phone: string
  role: Role
  mustChangePassword: boolean
  hasPassword: boolean
}
