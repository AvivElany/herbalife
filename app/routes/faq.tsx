import { Link } from 'react-router'
import { SHIPPING } from '../../shared/business.ts'
import { FaqList } from '../components/FaqList/FaqList.tsx'
import type { Route } from './+types/faq'

export const meta: Route.MetaFunction = () => [{ title: 'שאלות נפוצות' }]

const QUESTIONS = [
  ['כמה עולה משלוח?', `${SHIPPING.fee} ₪, ובקנייה מעל ${SHIPPING.freeFrom} ₪ המשלוח חינם.`],
  ['תוך כמה זמן מגיע?', `עד ${SHIPPING.businessDays} ימי עסקים, בשירות השליחויות של הרבלייף.`],
  ['אפשר להחזיר?', 'כן. יש אחריות להחזר כספי ל-30 יום. הפרטים בעמוד משלוחים והחזרות.'],
  ['צריך לדבר עם אבישי לפני שקונים?', 'אפשר ומומלץ, במיוחד בקנייה ראשונה.'],
  ['המוצרים הם תרופה?', 'לא. אלה מוצרי תזונה. בהיריון, בהנקה, במחלה או בנטילת תרופות כדאי להתייעץ עם רופא.'],
]

export default function Faq() {
  return (
    <div className="prose">
      <h1>שאלות נפוצות</h1>
      <FaqList questions={QUESTIONS} />
      <p>
        לא מצאתם תשובה? <Link to="/he/contact">צרו קשר</Link>.
      </p>
    </div>
  )
}
