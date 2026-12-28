import { Link } from 'react-router'
import { SHIPPING } from '../../shared/business.ts'
import { LegalPage } from '../components/LegalPage/LegalPage.tsx'
import type { Route } from './+types/shipping-returns'

export const meta: Route.MetaFunction = () => [{ title: 'משלוחים והחזרות' }]

export default function ShippingReturns() {
  return (
    <LegalPage title="משלוחים והחזרות">
      <h2>משלוחים</h2>
      <ul>
        <li>משלוח לכל הארץ מהמחסן של הרבלייף ישראל, בשירות השליחויות שלה.</li>
        <li>עלות: {SHIPPING.fee} ₪. בקנייה מעל {SHIPPING.freeFrom} ₪ המשלוח חינם.</li>
        <li>אספקה תוך {SHIPPING.businessDays} ימי עסקים מאישור ההזמנה.</li>
      </ul>
      <h2>אחריות להחזר כספי ל-30 יום</h2>
      <p>לא מרוצים? תוך 30 יום אפשר לקבל החזר מלא כולל דמי המשלוח, או זיכוי במוצרי הרבלייף אחרים, לפי בחירתכם.</p>
      <h2>ביטול עסקה לפי החוק</h2>
      <p>
        הפרטים והדרכים לביטול בעמוד <Link to="/he/cancel">ביטול עסקה</Link>.
      </p>
    </LegalPage>
  )
}
