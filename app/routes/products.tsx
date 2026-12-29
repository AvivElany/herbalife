import './products.css'
import { Link } from 'react-router'
import { listProducts } from '../../server/services/catalog.ts'
import { CATEGORIES, type Category } from '../../shared/catalog.ts'
import { Pagination } from '../components/Pagination/Pagination.tsx'
import { useProductDialog } from '../components/ProductDialog/useProductDialog.tsx'
import { ProductGrid } from '../components/ProductGrid/ProductGrid.tsx'
import type { Route } from './+types/products'

const PAGE_SIZE = 16

export const meta: Route.MetaFunction = () => [
  { title: 'מוצרים' },
  { name: 'description', content: 'מוצרי תזונה וטיפוח: שייקים, טבליות, תוספים וחבילות.' },
]

export async function loader({ request }: Route.LoaderArgs) {
  const query = new URL(request.url).searchParams
  const all = await listProducts()
  const keys = Object.keys(CATEGORIES) as Category[]
  const category = keys.find((key) => key === query.get('category'))
  // לפי סדר הקטגוריות. בתוך קטגוריה הסדר הוא לפי שם
  const matching = category
    ? all.filter((p) => p.category === category)
    : all.toSorted((a, b) => keys.indexOf(a.category) - keys.indexOf(b.category))
  const pages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(query.get('page'))) || 1))
  return {
    products: matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    categories: keys.filter((key) => all.some((p) => p.category === key)),
    category,
    total: matching.length,
    page,
    pages,
  }
}

function href(category: Category | undefined, page = 1) {
  const query = new URLSearchParams()
  if (category) query.set('category', category)
  if (page > 1) query.set('page', String(page))
  return query.size ? `/he/products?${query}` : '/he/products'
}

export default function Products({ loaderData }: Route.ComponentProps) {
  const { products, categories, category, total, page, pages } = loaderData
  const { open, dialog } = useProductDialog()

  return (
    <>
      <h1>מוצרים</h1>
      <p className="notice">תשלום באתר עוד לא פעיל. את ההזמנה שולחים <Link to="/he/cart">מהסל</Link> בווטסאפ.</p>
      {categories.length > 0 && (
        <nav aria-label="סינון לפי קטגוריה">
          <ul className="filters">
            {[undefined, ...categories].map((key) => (
              <li key={key ?? 'all'}>
                <Link to={href(key)} aria-current={key === category ? 'true' : undefined} preventScrollReset>
                  {key ? CATEGORIES[key] : 'הכל'}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <p role="status" className="results">
        {total} מוצרים{pages > 1 && ` · עמוד ${page} מתוך ${pages}`}
      </p>
      {total === 0 && <p>המוצרים יתווספו בקרוב.</p>}
      <h2 className="sr-only">{category ? CATEGORIES[category] : 'כל המוצרים'}</h2>
      <ProductGrid products={products} onOpen={open} />
      <Pagination page={page} pages={pages} href={(n) => href(category, n)} />
      {dialog}
    </>
  )
}
