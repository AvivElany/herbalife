import './RestockBanner.css'
import { Link } from 'react-router'

export function RestockBanner({ count }: { count: number }) {
  return (
    <p className="restock-banner">
      {count === 1 ? 'מוצר שהזמנתם כנראה עומד להיגמר.' : `${count} מוצרים שהזמנתם כנראה עומדים להיגמר.`}{' '}
      <Link to="/he/orders">להזמנה חוזרת</Link>
    </p>
  )
}
