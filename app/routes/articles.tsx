import { listArticles } from '../../server/services/content.ts'
import { ArticleCard } from '../components/ArticleCard/ArticleCard.tsx'
import { CardGrid } from '../components/CardGrid/CardGrid.tsx'
import type { Route } from './+types/articles'

export const meta: Route.MetaFunction = () => [{ title: 'כתבות' }]

export async function loader() {
  return { articles: await listArticles() }
}

export default function Articles({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1>כתבות</h1>
      {loaderData.articles.length === 0 && <p>כתבות יתווספו בקרוב.</p>}
      <CardGrid items={loaderData.articles.map((a) => ({ key: a.slug, node: <ArticleCard article={a} as="h2" /> }))} />
    </>
  )
}
