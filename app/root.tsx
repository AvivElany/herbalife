import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'
import type { Route } from './+types/root'
import '@fontsource-variable/heebo'
import './styles/base.css'
import './components/PageLayout/PageLayout.css' // גם עמוד השגיאה משתמש ב-.page

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return <Outlet />
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const status = isRouteErrorResponse(error) ? error.status : 500
  const message = status === 404 ? 'העמוד לא נמצא' : status === 403 ? 'אין לך הרשאה לעמוד הזה' : 'משהו השתבש'
  return (
    <main className="page">
      <title>{message}</title>
      <h1>{message}</h1>
      <p>
        <a href="/he">חזרה לדף הבית</a>
      </p>
    </main>
  )
}
