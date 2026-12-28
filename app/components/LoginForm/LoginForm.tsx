import { api } from '../../lib/api.ts'
import { Field, Form } from '../Form/Form.tsx'

export function LoginForm() {
  return (
    <Form
      submitLabel="כניסה"
      onSubmit={async (values) => {
        await api('/api/auth/login', 'POST', values)
        window.location.assign('/he/account')
      }}
    >
      <Field label="מייל" name="email" type="email" autoComplete="email" required />
      <Field label="סיסמה" name="password" type="password" autoComplete="current-password" required />
    </Form>
  )
}
