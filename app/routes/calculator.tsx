import { NutritionCalculator } from '../components/NutritionCalculator/NutritionCalculator.tsx'
import type { Route } from './+types/calculator'

export const meta: Route.MetaFunction = () => [{ title: 'מחשבון תזונתי' }]

export default function Calculator() {
  return (
    <>
      <h1>מחשבון תזונתי</h1>
      <p>ממלאים את הפרטים ומקבלים BMI, BMR והמלצה יומית לקלוריות, חלבון, שומן ופחמימות.</p>
      <NutritionCalculator />
      <p className="notice">אין באמור התחייבות כלשהי ויא מתאימה לאדם המתאמן 2-3 פעמים בשבוע ובתזונה מוקפדת ע"י יועץ תזונתי.</p>
      <p className="notice">זו הערכה כללית ולא ייעוץ רפואי. בהיריון, בהנקה, במחלה או בנטילת תרופות כדאי להתייעץ עם רופא.</p>
    </>
  )
}
