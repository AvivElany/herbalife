import './SocialButtons.css'
export function SocialButtons({ providers }: { providers: { google: boolean; apple: boolean } }) {
  if (!providers.google && !providers.apple) return null
  // קישורים רגילים: המעבר לספק הוא ניווט מלא של הדפדפן
  return (
    <div className="social">
      {providers.google && <a href="/api/auth/google">המשך עם Google</a>}
      {providers.apple && <a href="/api/auth/apple">המשך עם Apple</a>}
      <p>
        המשך עם ספק חיצוני מהווה אישור שאתם מעל גיל 18 והסכמה <a href="/he/terms">לתקנון</a> ול
        <a href="/he/privacy">מדיניות הפרטיות</a>.
      </p>
    </div>
  )
}
