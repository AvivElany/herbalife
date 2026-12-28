import { ContactList } from '../components/SiteFooter/ContactList.tsx'
import type { Route } from './+types/contact'

export const meta: Route.MetaFunction = () => [{ title: 'צור קשר' }]

export default function Contact() {
  return (
    <div className="prose">
      <h1>צור קשר</h1>
      <p>אבישי עונה לשאלות ומלווה לפני הקנייה ואחריה.</p>
      <ContactList />
    </div>
  )
}
