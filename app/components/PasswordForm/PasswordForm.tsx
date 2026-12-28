import { api } from '../../lib/api.ts'
import { Field, Form } from '../Form/Form.tsx'

export function PasswordForm({ hasPassword }: { hasPassword?: boolean }) {
  return (
    <Form
      submitLabel="עדכון סיסמה"
      onSubmit={async (values) => {
        await api('/api/me/password', 'PATCH', values)
        window.location.reload()
      }}
    >
      {hasPassword && (
        <Field label="סיסמה נוכחית" name="currentPassword" type="password" autoComplete="current-password" required />
      )}
      <Field label="סיסמה חדשה (10 תווים לפחות)" name="newPassword" type="password" autoComplete="new-password" minLength={10} required />
    </Form>
  )
}
