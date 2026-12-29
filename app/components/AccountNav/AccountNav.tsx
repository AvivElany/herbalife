import './AccountNav.css'
import { NavLink } from 'react-router'

const LINKS = [
  ['/he/account', 'פרטים וסיסמה'],
  ['/he/orders', 'ההזמנות שלי'],
  ['/he/progress', 'מעקב משקל'],
] as const

export function AccountNav() {
  return (
    <nav className="account-nav" aria-label="אזור אישי">
      <ul>
        {LINKS.map(([to, label]) => (
          <li key={to}>
            <NavLink to={to}>{label}</NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
