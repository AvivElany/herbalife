import './SiteHeader.css'
import { useState } from 'react'
import { Link } from 'react-router'
import { BUSINESS } from '../../../shared/business.ts'
import type { SessionUser } from '../../../shared/roles.ts'
import { CartLink } from '../CartLink/CartLink.tsx'
import { Logo } from '../Logo/Logo.tsx'
import { DistributorBar } from './DistributorBar.tsx'
import { MainNav } from './MainNav.tsx'

export function SiteHeader({ user }: { user: SessionUser | null }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="site-header" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <DistributorBar />
      <div className="wrap bar">
        <Link to="/he" className="brand" onClick={close}>
          <Logo />
          {BUSINESS.siteName}
        </Link>
        <CartLink onClick={close} />
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          תפריט
        </button>
        <MainNav user={user} open={open} onNavigate={close} />
      </div>
    </header>
  )
}
