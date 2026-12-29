import { Link } from 'react-router'
import { listProducts } from '../../server/services/catalog.ts'
import { listArticles, listRecommendations } from '../../server/services/content.ts'
import { AboutSection } from '../components/AboutSection/AboutSection.tsx'
import { ArticleCard } from '../components/ArticleCard/ArticleCard.tsx'
import { Benefits } from '../components/Benefits/Benefits.tsx'
import { CategoryChips } from '../components/CategoryChips/CategoryChips.tsx'
import { CtaSection } from '../components/CtaSection/CtaSection.tsx'
import { Hero } from '../components/Hero/Hero.tsx'
import { HowItWorks } from '../components/HowItWorks/HowItWorks.tsx'
import { Rail } from '../components/Rail/Rail.tsx'
import { RecommendationCard } from '../components/RecommendationCard/RecommendationCard.tsx'
import { RecommendedProducts } from '../components/RecommendedProducts/RecommendedProducts.tsx'
import type { Route } from './+types/home'

export const meta: Route.MetaFunction = () => [
  { title: 'אבישי · תזונה וליווי אישי' },
  { name: 'description', content: 'ליווי אישי לתזונה מאוזנת ומוצרי תזונה, עם משלוח לכל הארץ.' },
]

export async function loader() {
  const [products, all, articles, recommendations] = await Promise.all([
    listProducts({ recommendedOnly: true }),
    listProducts(),
    listArticles(8),
    listRecommendations(8),
  ])
  // אחוז ההנחה הממוצע, ורק כשכל המוצרים מוזלים
  const discounted = all.filter((p) => p.salePrice != null && p.salePrice < p.fullPrice)
  const discount =
    all.length > 0 && discounted.length === all.length
      ? Math.round((discounted.reduce((sum, p) => sum + 1 - p.salePrice! / p.fullPrice, 0) / all.length) * 100)
      : 0
  const categories = [...new Set(all.map((p) => p.category))]
  return { products, categories, discount, articles, recommendations }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { products, categories, discount, articles, recommendations } = loaderData
  return (
    <>
      <Hero discount={discount} />
      <Benefits />
      <RecommendedProducts products={products} />
      <CategoryChips available={categories} />
      <HowItWorks />
      <Rail
        title="כתבות"
        more={<Link to="/he/articles">לכל הכתבות</Link>}
        items={articles.map((a) => ({ key: a.slug, node: <ArticleCard article={a} /> }))}
      />
      <Rail
        title="המלצות"
        more={<Link to="/he/recommendations">לכל ההמלצות</Link>}
        items={recommendations.map((r) => ({ key: r.id, node: <RecommendationCard item={r} /> }))}
      />
      <AboutSection />
      <CtaSection />
    </>
  )
}
