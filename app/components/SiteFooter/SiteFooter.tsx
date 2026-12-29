import './SiteFooter.css'
import { ContactList } from './ContactList.tsx'
import { FooterLinks } from './FooterLinks.tsx'
import { LegalLine } from './LegalLine.tsx'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap columns">
        <FooterLinks
          label="קישורים באתר"
          title="באתר"
          links={[
            ['/he/products', 'מוצרים'],
            ['/he/articles', 'כתבות'],
            ['/he/recommendations', 'המלצות'],
            ['/he/faq', 'שאלות נפוצות'],
            ['/he/contact', 'צור קשר'],
          ]}
        />
        <FooterLinks
          label="מידע משפטי"
          title="מידע ומדיניות"
          links={[
            ['/he/terms', 'תקנון האתר'],
            ['/he/privacy', 'מדיניות פרטיות'],
            ['/he/accessibility', 'הצהרת נגישות'],
            ['/he/shipping-returns', 'משלוחים והחזרות'],
            ['/he/cancel', 'ביטול עסקה'],
          ]}
        />
        <div>
          <h2>יצירת קשר</h2>
          <ContactList />
        </div>
      </div>
      <LegalLine />
    </footer>
  )
}
