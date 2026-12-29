import { Link } from 'react-router'
import { BUSINESS, orMissing } from '../../../shared/business.ts'

// הודעה לפי סעיף 11 לחוק הגנת הפרטיות
export function PrivacyNotice() {
  return (
    <div className="notice">
      <p>
        אין חובה חוקית למסור את הפרטים. בלי שם, מייל וסיסמה (או כניסה דרך Google או Apple) לא ניתן לפתוח חשבון.
      </p>
      <p>
        המטרה: ניהול החשבון ושירות. בחשבון נשמר גם תוכן סל הקניות. בעלת המאגר: {orMissing(BUSINESS.ownerName, 'שם מלא')},{' '}
        {orMissing(BUSINESS.email, 'מייל')}. המידע נשמר אצל ספקי האחסון שמפעילים את האתר, ואינו נמכר. אפשר לבקש לעיין
        במידע ולתקן אותו. פרטים ב<Link to="/he/privacy">מדיניות הפרטיות</Link>.
      </p>
    </div>
  )
}
