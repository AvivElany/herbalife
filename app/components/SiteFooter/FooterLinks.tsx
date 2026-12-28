import { Link } from 'react-router'

export function FooterLinks({ label, title, links }: { label: string; title: string; links: [to: string, text: string][] }) {
  return (
    <nav aria-label={label}>
      <h2>{title}</h2>
      <ul>
        {links.map(([to, text]) => (
          <li key={to}>
            <Link to={to}>{text}</Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
