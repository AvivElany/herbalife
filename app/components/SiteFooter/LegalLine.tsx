import './LegalLine.css'
import { Link } from 'react-router'
import { BUSINESS, orMissing } from '../../../shared/business.ts'

export function LegalLine() {
  return (
    <div className="wrap fine">
      <p>
        {orMissing(BUSINESS.ownerName, 'שם מלא')}, עוסק מס' {orMissing(BUSINESS.dealerNumber, 'מספר עוסק')}. מפיצה
        עצמאית של הרבלייף. זהו אינו האתר הרשמי של הרבלייף.
      </p>
      <p>Herbalife והסימנים הנלווים הם רכוש Herbalife. מוצרי התזונה אינם תרופה ואינם מיועדים לאבחון, לטיפול או לריפוי.</p>
      <p>לביטול עסקה: בטלפון, בדואר רשום או בדואר אלקטרוני. <Link to="/he/cancel">כל הפרטים</Link>.</p>
    </div>
  )
}
