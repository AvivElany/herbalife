import './DistributorBar.css'
import { BUSINESS, orMissing, SHIPPING, telLink } from '../../../shared/business.ts'

/** פרטי המפיצה בראש כל עמוד (כלל 6.5). הלוגו הרשמי יתווסף מ-MyHerbalife */
export function DistributorBar() {
  return (
    <div className="distributor">
      <div className="wrap">
        {/* <strong>מפיצה עצמאית של הרבלייף</strong> */}
        <span>משלוח חינם עד הבית בהזמנות מעל {SHIPPING.freeFrom} ₪</span>
        <span>לייעוץ אישי: {orMissing(BUSINESS.ownerName, 'שם מלא')}</span>
        {telLink() ? (
          <a href={telLink()} dir="ltr">
            {BUSINESS.phone}
          </a>
        ) : (
          <span>{orMissing('', 'טלפון')}</span>
        )}
      </div>
    </div>
  )
}
