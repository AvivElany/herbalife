import type { SessionUser } from '../../../shared/roles.ts'
import { api } from '../../lib/api.ts'
import { Field, Form } from '../Form/Form.tsx'

export function ProfileForm({ user }: { user: SessionUser }) {
  return (
    <Form
      submitLabel="שמירה"
      onSubmit={async (values) => {
        await api('/api/me', 'PATCH', values)
        return 'הפרטים נשמרו'
      }}
    >
      <Field label="שם פרטי" name="firstName" defaultValue={user.firstName} required />
      <Field label="שם משפחה" name="lastName" defaultValue={user.lastName} required />
      <Field label="טלפון" name="phone" type="tel" defaultValue={user.phone} />
    </Form>
  )
}
