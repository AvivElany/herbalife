import { redirect } from 'react-router'
import { listUsers } from '../../server/services/users.ts'
import { UsersTable } from '../components/UsersTable/UsersTable.tsx'
import { userContext } from '../context.ts'
import { guarded } from '../lib/guard.server.ts'
import type { Route } from './+types/admin-users'

export const meta: Route.MetaFunction = () => [{ title: 'משתמשים' }, { name: 'robots', content: 'noindex' }]

export async function loader({ context }: Route.LoaderArgs) {
  const actor = context.get(userContext)
  if (actor?.mustChangePassword) throw redirect('/he/account')
  const users = await guarded(() => listUsers(actor))
  return { users, actor: actor! }
}

export default function AdminUsers({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1>משתמשים</h1>
      <UsersTable users={loaderData.users} actor={loaderData.actor} />
    </>
  )
}
