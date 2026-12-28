import { Link, redirect, useSearchParams } from 'react-router'
import { providerFlags } from '../../server/lib/oauthConfig.ts'
import { AuthCard } from '../components/AuthCard/AuthCard.tsx'
import { LoginForm } from '../components/LoginForm/LoginForm.tsx'
import { SocialButtons } from '../components/SocialButtons/SocialButtons.tsx'
import { userContext } from '../context.ts'
import type { Route } from './+types/login'

export const meta: Route.MetaFunction = () => [{ title: 'כניסה' }, { name: 'robots', content: 'noindex' }]

export function loader({ context }: Route.LoaderArgs) {
  if (context.get(userContext)) throw redirect('/he/account')
  return { providers: providerFlags() }
}

const ERRORS: Record<string, string> = {
  oauth: 'ההתחברות לא הושלמה. נסו שוב',
  admin: 'חשבון ניהול מתחבר בסיסמה בלבד',
}

export default function Login({ loaderData }: Route.ComponentProps) {
  const [search] = useSearchParams()
  const error = ERRORS[search.get('error') ?? '']

  return (
    <AuthCard title="כניסה">
      {error && <p className="error">{error}</p>}
      <LoginForm />
      <SocialButtons providers={loaderData.providers} />
      <p className="auth-alt">
        אין לכם חשבון? <Link to="/he/register">להרשמה</Link>
      </p>
    </AuthCard>
  )
}
