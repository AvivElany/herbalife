import './Benefits.css'
import { Link } from 'react-router'
import { SHIPPING } from '../../../shared/business.ts'

export function Benefits() {
  return (
    <ul className="benefits" aria-label="תנאי השירות">
      <li><strong>משלוח לכל הארץ</strong>{SHIPPING.fee} ₪, חינם מעל {SHIPPING.freeFrom} ₪</li>
      <li><strong>אספקה</strong>עד {SHIPPING.businessDays} ימי עסקים</li>
      <li><strong>אחריות 30 יום</strong><Link to="/he/shipping-returns">תנאי ההחזר</Link></li>
      <li><strong>ליווי אישי</strong>לפני הקנייה ואחריה</li>
    </ul>
  )
}
