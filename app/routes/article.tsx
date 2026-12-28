import { data, Link } from 'react-router'
import { findArticle } from '../../server/services/catalog.ts'
import type { Route } from './+types/article'

export const meta: Route.MetaFunction = ({ loaderData }) => [{ title: loaderData?.article.title ?? 'כתבה' }]

export async function loader({ params }: Route.LoaderArgs) {
  const article = await findArticle(params.slug)
  if (!article) throw data(null, { status: 404 })
  return { article }
}

export default function Article({ loaderData }: Route.ComponentProps) {
  const { article } = loaderData
  return (
    <article className="prose">
      <h1>{article.title}</h1>
      {article.isSample && <p className="notice">כתבת דוגמה</p>}
      <p>{article.body}</p>
      <p>
        <Link to="/he/articles">לכל הכתבות</Link>
      </p>
    </article>
  )
}
