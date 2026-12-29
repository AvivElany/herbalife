import { redirect } from 'react-router'
import { AccountNav } from '../components/AccountNav/AccountNav.tsx'
import { PasswordForm } from '../components/PasswordForm/PasswordForm.tsx'
import { ProfileForm } from '../components/ProfileForm/ProfileForm.tsx'
import { userContext } from '../context.ts'
import type { Route } from './+types/account'

export const meta: Route.MetaFunction = () => [{ title: 'החשבון שלי' }, { name: 'robots', content: 'noindex' }]

export function loader({ context }: Route.LoaderArgs) {
  const user = context.get(userContext)
  if (!user) throw redirect('/he/login')
  return { user }
}

export default function Account({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData
  return (
    <>
      <h1>החשבון שלי</h1>
      <AccountNav />
      <p dir="ltr">{user.email}</p>
      {user.mustChangePassword && <p className="error">הסיסמה אופסה. יש להחליף אותה לפני שממשיכים.</p>}

      <h2>פרטים</h2>
      <ProfileForm user={user} />

      <h2>{user.hasPassword ? 'החלפת סיסמה' : 'הגדרת סיסמה'}</h2>
      <PasswordForm hasPassword={user.hasPassword} />
    </>
  )
}
