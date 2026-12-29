import './article.css'
import { data, Link } from 'react-router'
import { findArticle } from '../../server/services/content.ts'
import { formatDate } from '../../shared/content.ts'
import type { Route } from './+types/article'

export const meta: Route.MetaFunction = ({ loaderData }) => {
  const article = loaderData?.article
  if (!article) return [{ title: 'כתבה' }]
  return [{ title: article.title }, { name: 'description', content: article.subtitle }]
}

export async function loader({ params }: Route.LoaderArgs) {
  const article = await findArticle(params.slug)
  if (!article) throw data(null, { status: 404 })
  return { article }
}

export default function Article({ loaderData }: Route.ComponentProps) {
  const { article } = loaderData
  return (
    <article className="prose article">
      <header>
        <h1>{article.title}</h1>
        {article.subtitle && <p className="lead">{article.subtitle}</p>}
        {article.publishDate && (
          <p className="date">
            <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
          </p>
        )}
      </header>
      {article.isSample && <p className="notice">כתבת דוגמה</p>}
      {article.mainImage && <img className="main-image" src={article.mainImage} alt="" />}
      {article.phrases.map((phrase, i) => (
        <section key={i}>
          {phrase.subtitle && <h2>{phrase.subtitle}</h2>}
          {phrase.text && <p className="text">{phrase.text}</p>}
          {phrase.image && <img src={phrase.image} alt="" loading="lazy" />}
        </section>
      ))}
      {article.images.length > 0 && (
        <ul className="gallery" aria-label="תמונות נוספות">
          {article.images.map((src, i) => (
            <li key={i}>
              <img src={src} alt="" loading="lazy" />
            </li>
          ))}
        </ul>
      )}
      <p>
        <Link to="/he/articles">לכל הכתבות</Link>
      </p>
    </article>
  )
}
