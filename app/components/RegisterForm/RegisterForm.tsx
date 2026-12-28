import { Link } from 'react-router'
import { api } from '../../lib/api.ts'
import { Field, Form } from '../Form/Form.tsx'

export function RegisterForm() {
  return (
    <Form
      submitLabel="יצירת חשבון"
      onSubmit={async (values) => {
        await api('/api/auth/register', 'POST', { ...values, acceptTerms: values.acceptTerms === 'on' })
        window.location.assign('/he/account')
      }}
    >
      <Field label="שם פרטי" name="firstName" autoComplete="given-name" required />
      <Field label="שם משפחה" name="lastName" autoComplete="family-name" required />
      <Field label="מייל" name="email" type="email" autoComplete="email" required />
      <Field label="סיסמה (10 תווים לפחות)" name="password" type="password" autoComplete="new-password" minLength={10} required />
      <label className="check">
        <input type="checkbox" name="acceptTerms" required />
        <span>
          אני בן/בת 18 ומעלה, ומאשר/ת את <Link to="/he/terms">התקנון</Link> ואת <Link to="/he/privacy">מדיניות הפרטיות</Link>
        </span>
      </label>
    </Form>
  )
}
