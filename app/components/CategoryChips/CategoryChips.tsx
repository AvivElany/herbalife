import './CategoryChips.css'
import { Link } from 'react-router'
import { CATEGORIES } from '../../../shared/catalog.ts'
import { Section } from '../Section/Section.tsx'

export function CategoryChips() {
  return (
    <Section id="categories" title="קטגוריות">
      <ul className="chips">
        {Object.entries(CATEGORIES).map(([key, label]) => (
          <li key={key}>
            <Link to={`/he/products#${key}`}>{label}</Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}
