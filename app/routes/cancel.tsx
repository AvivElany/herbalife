import { BUSINESS, mailLink, orMissing, telLink } from '../../shared/business.ts'
import { LegalPage } from '../components/LegalPage/LegalPage.tsx'
import type { Route } from './+types/cancel'

export const meta: Route.MetaFunction = () => [{ title: 'ביטול עסקה' }]

const TEMPLATE = 'שם מלא:\nמספר תעודת זהות:\nמספר הזמנה:\nתאריך קבלת המוצר:\n\nאני מבקש/ת לבטל את העסקה.'

export default function Cancel() {
  const mail = mailLink('ביטול עסקה', TEMPLATE)
  return (
    <LegalPage title="ביטול עסקה">
      <p>אפשר לשלוח הודעת ביטול באחת מהדרכים הבאות. יש לציין שם מלא ומספר תעודת זהות.</p>
      <ul>
        <li>
          {mail ? (
            <a href={mail} className="button">
              שליחת הודעת ביטול במייל
            </a>
          ) : (
            <span>מייל: {orMissing('', 'מייל')}</span>
          )}
        </li>
        <li>
          בטלפון: {telLink() ? <a href={telLink()} dir="ltr">{BUSINESS.phone}</a> : orMissing('', 'טלפון')}
        </li>
        <li>בדואר רשום: {orMissing(BUSINESS.address, 'כתובת')}</li>
      </ul>
      <h2>מועדים והחזר</h2>
      <ul>
        <li>לפי חוק הגנת הצרכן אפשר לבטל עסקה תוך 14 יום מקבלת המוצר או ממסמך פרטי העסקה, המאוחר מביניהם.</li>
        <li>
          אדם עם מוגבלות, אזרח ותיק (65 ומעלה) ועולה חדש (עד 5 שנים) יכולים לבטל תוך ארבעה חודשים, כשההתקשרות כללה
          שיחה, גם בתקשורת אלקטרונית.
        </li>
        <li>בביטול לפי החוק שאינו בגלל פגם או אי התאמה, ניתן לגבות דמי ביטול של עד 5% או 100 ₪, הנמוך מביניהם.</li>
        <li>
          בנוסף ניתנת <strong>אחריות להחזר כספי ל-30 יום</strong>: החזר מלא כולל משלוח, או זיכוי במוצרים, לפי בחירתכם.
        </li>
        <li>החזר כספי יינתן תוך 14 יום מקבלת הודעת הביטול.</li>
      </ul>
    </LegalPage>
  )
}
