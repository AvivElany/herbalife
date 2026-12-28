import '../Card/Card.css'
import { Link } from 'react-router'
import type { ArticleCardData } from '../../../shared/catalog.ts'

export function ArticleCard({ article, as: Heading = 'h3' }: { article: ArticleCardData; as?: 'h2' | 'h3' }) {
  return (
    <article className="card">
      {article.isSample && <p className="tag">דוגמה</p>}
      <Heading>
        <Link to={`/he/articles/${article.slug}`}>{article.title}</Link>
      </Heading>
      <p>{article.summary}</p>
    </article>
  )
}
