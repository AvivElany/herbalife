import { listProducts } from '../../server/services/catalog.ts'
import { CartView } from '../components/CartView/CartView.tsx'
import type { Route } from './+types/cart'

export const meta: Route.MetaFunction = () => [{ title: 'סל הקניות' }, { name: 'robots', content: 'noindex' }]

export async function loader() {
  return { products: await listProducts() }
}

export default function Cart({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1>סל הקניות</h1>
      <CartView products={loaderData.products} />
    </>
  )
}
