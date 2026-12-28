import '../DataTable/DataTable.css'
import { useState } from 'react'
import { useRevalidator } from 'react-router'
import { hasRole, type Role, type SessionUser } from '../../../shared/roles.ts'
import { api } from '../../lib/api.ts'

interface Row {
  id: string
  firstName: string
  lastName: string
  email: string
  role: Role
}

const ROLE_NAMES: Record<Role, string> = { customer: 'לקוח', manager: 'מנהלת', developer: 'אחראי פיתוח' }

export function UsersTable({ users, actor }: { users: Row[]; actor: SessionUser }) {
  const revalidator = useRevalidator()
  const [confirming, setConfirming] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const canEdit = hasRole(actor, 'developer')

  async function run(action: () => Promise<string>) {
    setConfirming(undefined)
    try {
      setNotice(await action())
      await revalidator.revalidate()
    } catch (error) {
      setNotice((error as Error).message)
    }
  }

  function confirmButton(key: string, label: string, action: () => Promise<string>) {
    return confirming === key ? (
      <button type="button" className="danger" onClick={() => run(action)}>
        לאשר {label}?
      </button>
    ) : (
      <button type="button" className="link" onClick={() => setConfirming(key)}>
        {label}
      </button>
    )
  }

  return (
    <>
      {notice && (
        <p role="status" className="success">
          {notice}
        </p>
      )}
      <table>
        <thead>
          <tr>
            <th>שם</th>
            <th>מייל</th>
            <th>תפקיד</th>
            {canEdit && <th>פעולות</th>}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                {user.firstName} {user.lastName}
              </td>
              <td dir="ltr">{user.email}</td>
              <td>{ROLE_NAMES[user.role]}</td>
              {canEdit && (
                <td>
                  {user.id !== actor.id && (
                    <>
                      {confirmButton(`reset-${user.id}`, 'איפוס סיסמה', async () => {
                        const { temporaryPassword } = await api<{ temporaryPassword: string }>(
                          `/api/admin/users/${user.id}/reset-password`,
                          'POST',
                        )
                        return `סיסמה זמנית עבור ${user.email}: ${temporaryPassword} (מוצגת פעם אחת)`
                      })}
                      {confirmButton(`remove-${user.id}`, 'הסרה', async () => {
                        await api(`/api/admin/users/${user.id}`, 'DELETE')
                        return `${user.email} הוסר`
                      })}
                    </>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
