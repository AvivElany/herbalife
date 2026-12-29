import './products.css'
import { Link } from 'react-router'
import { listProducts } from '../../server/services/catalog.ts'
import { CATEGORIES, searchProducts, SORTS, type Category, type Sort } from '../../shared/catalog.ts'
import { Pagination } from '../components/Pagination/Pagination.tsx'
import { useProductDialog } from '../components/ProductDialog/useProductDialog.tsx'
import { ProductGrid } from '../components/ProductGrid/ProductGrid.tsx'
import { ProductSearch } from '../components/ProductSearch/ProductSearch.tsx'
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
  const inCategory = category ? all.filter((p) => p.category === category) : all
  const search = {
    q: (query.get('q') ?? '').trim().slice(0, 60),
    flavor: query.get('flavor') ?? '',
    sort: (Object.keys(SORTS) as Sort[]).find((key) => key === query.get('sort')) ?? 'category',
  }
  const matching = searchProducts(inCategory, search)
  const pages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(query.get('page'))) || 1))
  return {
    products: matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    categories: keys.filter((key) => all.some((p) => p.category === key)),
    category,
    total: matching.length,
    search,
    flavors: [...new Set(inCategory.flatMap((p) => p.flavors.map((f) => f.name)))].sort((a, b) => a.localeCompare(b, 'he')),
    page,
    pages,
  }
}

function href(category: Category | undefined, page = 1, search?: { q: string; flavor: string; sort: Sort }) {
  const query = new URLSearchParams()
  if (category) query.set('category', category)
  if (search?.q) query.set('q', search.q)
  if (search?.flavor) query.set('flavor', search.flavor)
  if (search && search.sort !== 'category') query.set('sort', search.sort)
  if (page > 1) query.set('page', String(page))
  return query.size ? `/he/products?${query}` : '/he/products'
}

export default function Products({ loaderData }: Route.ComponentProps) {
  const { products, categories, category, total, page, pages, search, flavors } = loaderData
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
      <ProductSearch {...search} category={category} flavors={flavors} />
      <p role="status" className="results">
        {total} מוצרים{pages > 1 && ` · עמוד ${page} מתוך ${pages}`}
      </p>
      {total === 0 && <p>{search.q || search.flavor ? 'לא נמצאו מוצרים מתאימים. נסו מילה אחרת.' : 'המוצרים יתווספו בקרוב.'}</p>}
      <h2 className="sr-only">{category ? CATEGORIES[category] : 'כל המוצרים'}</h2>
      <ProductGrid products={products} onOpen={open} />
      <Pagination page={page} pages={pages} href={(n) => href(category, n, search)} />
      {dialog}
    </>
  )
}
