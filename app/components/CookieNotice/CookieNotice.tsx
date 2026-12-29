import './CookieNotice.css'
import { useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'

const KEY = 'cookie-notice'

const subscribe = () => () => {}
function seen() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

/** הודעה לא חוסמת. יש באתר רק אחסון חיוני, ולכן אין כאן בחירה אלא אישור קריאה */
export function CookieNotice() {
  // בשרת ובטעינה הראשונה לא מציגים, כדי שמי שכבר אישר לא יראה הבהוב
  const acknowledged = useSyncExternalStore(subscribe, seen, () => true)
  const [closed, setClosed] = useState(false)
  if (acknowledged || closed) return null

  function close() {
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      /* ההודעה תופיע שוב בביקור הבא */
    }
    setClosed(true)
  }

  return (
    <aside className="cookie-notice" aria-label="הודעה על עוגיות">
      <p>
        האתר משתמש רק בעוגיות ובאחסון בדפדפן שנחוצים לפעולתו: חיבור לחשבון, אבטחה וסל הקניות. אין מעקב ואין פרסום.{' '}
        <Link to="/he/privacy">מדיניות הפרטיות</Link>
      </p>
      <button type="button" onClick={close}>
        הבנתי
      </button>
    </aside>
  )
}
