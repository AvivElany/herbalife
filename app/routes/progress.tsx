import { getProgress } from '../../server/services/progress.ts'
import { AccountNav } from '../components/AccountNav/AccountNav.tsx'
import { WeightTracker } from '../components/WeightTracker/WeightTracker.tsx'
import { userContext } from '../context.ts'
import { guarded } from '../lib/guard.server.ts'
import type { Route } from './+types/progress'

export const meta: Route.MetaFunction = () => [{ title: 'מעקב משקל' }, { name: 'robots', content: 'noindex' }]

export async function loader({ context }: Route.LoaderArgs) {
  return guarded(() => getProgress(context.get(userContext)))
}

export default function Progress({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1>מעקב משקל</h1>
      <AccountNav />
      <WeightTracker {...loaderData} />
    </>
  )
}
