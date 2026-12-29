import './MainNav.css'
import { NavLink } from 'react-router'
import { hasRole, type SessionUser } from '../../../shared/roles.ts'
import { api } from '../../lib/api.ts'

const MAIN_LINKS = [
  { to: '/he', label: 'בית' },
  { to: '/he/products', label: 'מוצרים' },
  { to: '/he/articles', label: 'כתבות' },
  { to: '/he/recommendations', label: 'המלצות' },
  { to: '/he/calculator', label: 'מחשבון תזונה' },
  { to: '/he/faq', label: 'שאלות נפוצות' },
  { to: '/he/contact', label: 'צור קשר' },
]

export function MainNav({ user, open, onNavigate }: { user: SessionUser | null; open: boolean; onNavigate: () => void }) {
  async function logout() {
    await api('/api/auth/logout', 'POST')
    window.location.assign('/he')
  }

  return (
    <nav id="main-nav" aria-label="ניווט ראשי" className={open ? 'open' : undefined}>
      <ul>
        {MAIN_LINKS.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} end onClick={onNavigate}>
              {link.label}
            </NavLink>
          </li>
        ))}
        {user ? (
          <>
            <li>
              <NavLink to="/he/account" onClick={onNavigate}>
                החשבון שלי
              </NavLink>
            </li>
            {hasRole(user, 'manager') && (
              <li>
                <NavLink to="/he/admin/users" onClick={onNavigate}>
                  משתמשים
                </NavLink>
              </li>
            )}
            {hasRole(user, 'developer') && (
              <li>
                <NavLink to="/he/admin/audit" onClick={onNavigate}>
                  יומן פעולות
                </NavLink>
              </li>
            )}
            <li>
              <button type="button" className="link" onClick={logout}>
                יציאה
              </button>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/he/login" className="login" onClick={onNavigate}>
              התחברות
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  )
}
