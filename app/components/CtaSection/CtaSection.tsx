import './CtaSection.css'
import { Link } from 'react-router'
import { whatsappLink } from '../../../shared/business.ts'
import { Section } from '../Section/Section.tsx'

export function CtaSection() {
  return (
    <Section id="cta" title="לא בטוחים מה מתאים לכם?" className="cta">
      <p>ספרו לאבישי מה המטרה שלכם, והיא תעזור לבחור.</p>
      <p className="actions">
        {whatsappLink() ? (
          <a href={whatsappLink()} className="button">
            הודעה בווטסאפ
          </a>
        ) : null}
        <Link to="/he/contact" className="button secondary">
          כל דרכי הקשר
        </Link>
      </p>
    </Section>
  )
}
