import { redirect } from 'react-router'
import { listAudit } from '../../server/services/audit.ts'
import { AuditTable } from '../components/AuditTable/AuditTable.tsx'
import { userContext } from '../context.ts'
import { guarded } from '../lib/guard.server.ts'
import type { Route } from './+types/admin-audit'

export const meta: Route.MetaFunction = () => [{ title: 'יומן פעולות' }, { name: 'robots', content: 'noindex' }]

export async function loader({ context }: Route.LoaderArgs) {
  const actor = context.get(userContext)
  if (actor?.mustChangePassword) throw redirect('/he/account')
  return { entries: await guarded(() => listAudit(actor)) }
}


export default function AdminAudit({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1>יומן פעולות</h1>
      {loaderData.entries.length === 0 ? (
        <p>אין פעולות עדיין.</p>
      ) : (
        <AuditTable entries={loaderData.entries} />
      )}
    </>
  )
}
