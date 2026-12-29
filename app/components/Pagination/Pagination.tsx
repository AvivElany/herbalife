import './Pagination.css'
import { Link } from 'react-router'

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages < 2) return null
  return (
    <nav className="pagination" aria-label="עימוד">
      <ul>
        {page > 1 && (
          <li>
            <Link to={href(page - 1)}>הקודם</Link>
          </li>
        )}
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <Link to={href(n)} aria-current={n === page ? 'page' : undefined} aria-label={`עמוד ${n}`}>
              {n}
            </Link>
          </li>
        ))}
        {page < pages && (
          <li>
            <Link to={href(page + 1)}>הבא</Link>
          </li>
        )}
      </ul>
    </nav>
  )
}
