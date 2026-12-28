import { Link } from 'react-router'
import { listArticles, listProducts } from '../../server/services/catalog.ts'
import { AboutSection } from '../components/AboutSection/AboutSection.tsx'
import { ArticleCard } from '../components/ArticleCard/ArticleCard.tsx'
import { Benefits } from '../components/Benefits/Benefits.tsx'
import { CategoryChips } from '../components/CategoryChips/CategoryChips.tsx'
import { CtaSection } from '../components/CtaSection/CtaSection.tsx'
import { Hero } from '../components/Hero/Hero.tsx'
import { HowItWorks } from '../components/HowItWorks/HowItWorks.tsx'
import { Rail } from '../components/Rail/Rail.tsx'
import { RecommendedProducts } from '../components/RecommendedProducts/RecommendedProducts.tsx'
import type { Route } from './+types/home'

export const meta: Route.MetaFunction = () => [
  { title: 'אבישי · תזונה וליווי אישי' },
  { name: 'description', content: 'ליווי אישי לתזונה מאוזנת ומוצרי תזונה, עם משלוח לכל הארץ.' },
]

export async function loader() {
  const [products, articles] = await Promise.all([listProducts({ recommendedOnly: true }), listArticles(8)])
  return { products, articles }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { products, articles } = loaderData
  return (
    <>
      <Hero />
      <Benefits />
      <RecommendedProducts products={products} />
      <CategoryChips />
      <HowItWorks />
      <Rail
        title="כתבות"
        more={<Link to="/he/articles">לכל הכתבות</Link>}
        items={articles.map((a) => ({ key: a.slug, node: <ArticleCard article={a} /> }))}
      />
      <AboutSection />
      <CtaSection />
    </>
  )
}
