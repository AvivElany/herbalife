import './ProductSearch.css'
import { Form, Link } from 'react-router'
import { SORTS, type Category, type Sort } from '../../../shared/catalog.ts'

/** טופס GET: החיפוש נשמר בכתובת, ועובד גם בלי JavaScript */
export function ProductSearch({
  q,
  flavor,
  sort,
  category,
  flavors,
}: {
  q: string
  flavor: string
  sort: Sort
  category?: Category
  flavors: string[]
}) {
  const active = q || flavor || sort !== 'category'

  return (
    // המפתח מאפס את השדות כשהכתובת משתנה
    <Form key={`${q}|${flavor}|${sort}|${category}`} action="/he/products" role="search" className="product-search" preventScrollReset>
      {category && <input type="hidden" name="category" value={category} />}
      <label>
        חיפוש
        <input type="search" name="q" defaultValue={q} maxLength={60} placeholder="שם מוצר או טעם" />
      </label>
      {flavors.length > 0 && (
        <label>
          טעם
          <select name="flavor" defaultValue={flavor}>
            <option value="">כל הטעמים</option>
            {flavors.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        מיון
        <select name="sort" defaultValue={sort}>
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button type="submit">חיפוש</button>
      {active && <Link to={category ? `/he/products?category=${category}` : '/he/products'}>ניקוי</Link>}
    </Form>
  )
}
