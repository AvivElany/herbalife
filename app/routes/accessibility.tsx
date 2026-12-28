import { BUSINESS, mailLink, orMissing, telLink } from '../../shared/business.ts'
import { LegalPage } from '../components/LegalPage/LegalPage.tsx'
import type { Route } from './+types/accessibility'

export const meta: Route.MetaFunction = () => [{ title: 'הצהרת נגישות' }]

export default function Accessibility() {
  return (
    <LegalPage title="הצהרת נגישות">
      <p>
        חשוב לנו שכל אחד יוכל להשתמש באתר. האתר נבנה בהכוונת התקן הישראלי ת"י 5568 לנגישות תכנים באינטרנט, ברמה AA כיעד.
        טרם בוצעה בדיקה של מורשה נגישות.
      </p>
      <h2>מה נעשה</h2>
      <ul>
        <li>מבנה סמנטי עם כותרות, אזורי ניווט וקישור "דילוג לתוכן".</li>
        <li>האתר בנוי להפעלה במקלדת, עם סימון ברור של המיקום.</li>
        <li>שורות הגלילה אינן זזות מעצמן ויש להן כפתורים.</li>
        <li>התאמה לנייד ולהגדלת טקסט, וכיבוד ההגדרה להפחתת תנועה.</li>
        <li>עברית מימין לשמאל, ותוויות לכל שדה בטפסים.</li>
      </ul>
      <h2>מגבלות ידועות</h2>
      <ul>
        <li>תמונות מוצרים וסרטונים טרם נוספו ולא נבדקו.</li>
        <li>לא בוצעה בדיקה עם כל קוראי המסך.</li>
      </ul>
      <h2>פטור</h2>
      <p>
        עוסק פטור פטור מהתאמות הנגישות לאינטרנט לפי תקנה 35ו(ז) לתקנות שוויון זכויות לאנשים עם מוגבלות. גם כך אנחנו
        פועלים להנגיש את האתר, וניתן לקבל כל מידע ושירות שבאתר בטלפון או במייל.
      </p>
      <h2>פנייה בנושא נגישות</h2>
      <p>נתקלתם בקושי, או צריכים מידע בדרך אחרת? כתבו או התקשרו:</p>
      <ul>
        <li>{orMissing(BUSINESS.ownerName, 'שם איש קשר')}</li>
        <li>טלפון: {telLink() ? <a href={telLink()} dir="ltr">{BUSINESS.phone}</a> : orMissing('', 'טלפון')}</li>
        <li>מייל: {mailLink() ? <a href={mailLink('נגישות באתר')}>{BUSINESS.email}</a> : orMissing('', 'מייל')}</li>
      </ul>
    </LegalPage>
  )
}
