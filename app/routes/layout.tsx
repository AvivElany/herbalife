import { useEffect, useRef } from 'react'
import { data, Outlet, useLocation } from 'react-router'
import { restockDue } from '../../server/services/orders.ts'
import { CookieNotice } from '../components/CookieNotice/CookieNotice.tsx'
import { PageLayout } from '../components/PageLayout/PageLayout.tsx'
import { RestockBanner } from '../components/RestockBanner/RestockBanner.tsx'
import { SiteFooter } from '../components/SiteFooter/SiteFooter.tsx'
import { SiteHeader } from '../components/SiteHeader/SiteHeader.tsx'
import { SkipLink } from '../components/SkipLink/SkipLink.tsx'
import { userContext } from '../context.ts'
import { syncCart } from '../lib/cart.ts'
import type { Route } from './+types/layout'

export async function loader({ params, context }: Route.LoaderArgs) {
  if (params.lang !== 'he') throw data(null, { status: 404 })
  const user = context.get(userContext)
  // משתמש שצריך להחליף סיסמה לא מורשה לקרוא הזמנות
  const restock = user && !user.mustChangePassword ? (await restockDue(user)).length : 0
  return { user, restock }
}

export function headers() {
  // העמודים תלויים במשתמש המחובר ולכן לא נשמרים במטמון משותף
  return { 'Cache-Control': 'private, no-cache' }
}

export default function SiteLayout({ loaderData }: Route.ComponentProps) {
  const main = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const lastPath = useRef(pathname)

  const userId = loaderData.user?.id ?? null
  useEffect(() => {
    void syncCart(userId)
  }, [userId])

  // אחרי מעבר עמוד, קוראי מסך ומקלדת מתחילים מהתוכן
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <>
      <SkipLink />
      <SiteHeader user={loaderData.user} />
      <PageLayout ref={main}>
        {loaderData.restock > 0 && !pathname.endsWith('/orders') && <RestockBanner count={loaderData.restock} />}
        <Outlet />
      </PageLayout>
      <SiteFooter />
      <CookieNotice />
    </>
  )
}
