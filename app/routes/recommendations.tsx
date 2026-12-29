import { listRecommendations } from '../../server/services/content.ts'
import { CardGrid } from '../components/CardGrid/CardGrid.tsx'
import { RecommendationCard } from '../components/RecommendationCard/RecommendationCard.tsx'
import type { Route } from './+types/recommendations'

export const meta: Route.MetaFunction = () => [{ title: 'המלצות' }]

export async function loader() {
  return { items: await listRecommendations() }
}

export default function Recommendations({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1>המלצות</h1>
      {loaderData.items.length === 0 && <p>המלצות יתווספו בקרוב.</p>}
      <CardGrid items={loaderData.items.map((r) => ({ key: r.id, node: <RecommendationCard item={r} /> }))} />
    </>
  )
}
