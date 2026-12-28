import { redirect } from 'react-router'
import { PrivacyNotice } from '../components/PrivacyNotice/PrivacyNotice.tsx'
import { providerFlags } from '../../server/lib/oauthConfig.ts'
import { AuthCard } from '../components/AuthCard/AuthCard.tsx'
import { RegisterForm } from '../components/RegisterForm/RegisterForm.tsx'
import { SocialButtons } from '../components/SocialButtons/SocialButtons.tsx'
import { userContext } from '../context.ts'
import type { Route } from './+types/register'

export const meta: Route.MetaFunction = () => [{ title: 'הרשמה' }, { name: 'robots', content: 'noindex' }]

export function loader({ context }: Route.LoaderArgs) {
  if (context.get(userContext)) throw redirect('/he/account')
  return { providers: providerFlags() }
}

export default function Register({ loaderData }: Route.ComponentProps) {
  return (
    <AuthCard title="הרשמה">
      <PrivacyNotice />
      <RegisterForm />
      <SocialButtons providers={loaderData.providers} />
    </AuthCard>
  )
}
