import './CategoryChips.css'
import { Link } from 'react-router'
import { CATEGORIES, type Category } from '../../../shared/catalog.ts'
import { Section } from '../Section/Section.tsx'

export function CategoryChips({ available }: { available: Category[] }) {
  return (
    <Section id="categories" title="קטגוריות">
      <ul className="chips">
        {Object.entries(CATEGORIES).filter(([key]) => available.includes(key as Category)).map(([key, label]) => (
          <li key={key}>
            <Link to={`/he/products?category=${key}`}>{label}</Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}
