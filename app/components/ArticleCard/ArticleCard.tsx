import '../Card/Card.css'
import './ArticleCard.css'
import { Link } from 'react-router'
import { formatDate, type ArticleCardData } from '../../../shared/content.ts'

export function ArticleCard({ article, as: Heading = 'h3' }: { article: ArticleCardData; as?: 'h2' | 'h3' }) {
  return (
    <article className="card article-card">
      {article.mainImage && <img src={article.mainImage} alt="" loading="lazy" />}
      {article.isSample && <p className="tag">דוגמה</p>}
      <Heading>
        <Link to={`/he/articles/${article.slug}`}>{article.title}</Link>
      </Heading>
      <p>{article.subtitle}</p>
      {article.publishDate && (
        <p className="date">
          <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
        </p>
      )}
    </article>
  )
}
