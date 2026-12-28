import './CartLink.css'
import { NavLink } from 'react-router'
import { useCart } from '../../lib/cart.ts'

export function CartLink({ onClick }: { onClick: () => void }) {
  const count = Object.values(useCart() ?? {}).reduce((sum, qty) => sum + qty, 0)
  return (
    <NavLink to="/he/cart" className="cart-link" onClick={onClick}>
      סל{count > 0 && <span className="cart-count">{count}</span>}
    </NavLink>
  )
}
