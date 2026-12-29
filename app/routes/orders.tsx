import { listOrders, remindersEnabled } from '../../server/services/orders.ts'
import { dueForRestock } from '../../shared/orders.ts'
import { AccountNav } from '../components/AccountNav/AccountNav.tsx'
import { OrderHistory } from '../components/OrderHistory/OrderHistory.tsx'
import { userContext } from '../context.ts'
import { guarded } from '../lib/guard.server.ts'
import type { Route } from './+types/orders'

export const meta: Route.MetaFunction = () => [{ title: 'ההזמנות שלי' }, { name: 'robots', content: 'noindex' }]

export async function loader({ context }: Route.LoaderArgs) {
  const user = context.get(userContext)
  return guarded(async () => {
    const [orders, reminders] = await Promise.all([listOrders(user), remindersEnabled(user)])
    return { orders, reminders, due: reminders ? dueForRestock(orders) : [] }
  })
}

export default function Orders({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1>ההזמנות שלי</h1>
      <AccountNav />
      <OrderHistory {...loaderData} />
    </>
  )
}
