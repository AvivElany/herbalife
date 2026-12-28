import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { listProducts } from '../../server/services/catalog.ts'
import { CATEGORIES } from '../../shared/catalog.ts'
import { ProductCard } from '../components/ProductCard/ProductCard.tsx'
import { CardGrid } from '../components/CardGrid/CardGrid.tsx'
import { Section } from '../components/Section/Section.tsx'
import type { Route } from './+types/products'

export const meta: Route.MetaFunction = () => [
  { title: 'מוצרים' },
  { name: 'description', content: 'מוצרי תזונה וטיפוח: שייקים, טבליות, תוספים וחבילות.' },
]

export async function loader() {
  return { products: await listProducts() }
}

export default function Products({ loaderData }: Route.ComponentProps) {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <>
      <h1>מוצרים</h1>
      <p className="notice">ההזמנה באתר עוד לא פתוחה. להזמנה <a href="/he/contact">צרו קשר</a>.</p>
      {loaderData.products.length === 0 && <p>המוצרים יתווספו בקרוב.</p>}
      {Object.entries(CATEGORIES).map(([key, label]) => {
        const products = loaderData.products.filter((p) => p.category === key)
        if (products.length === 0) return null
        return (
          <Section key={key} id={key} title={label}>
            <CardGrid items={products.map((p) => ({ key: p.id, node: <ProductCard product={p} /> }))} />
          </Section>
        )
      })}
    </>
  )
}
