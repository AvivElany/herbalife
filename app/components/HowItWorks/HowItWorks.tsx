import './HowItWorks.css'
import { Section } from '../Section/Section.tsx'

export function HowItWorks() {
  return (
    <Section id="how" title="איך זה עובד">
      <ol className="steps">
        <li><strong>בוחרים</strong>מוצרים או חבילה שמתאימים לכם.</li>
        <li><strong>מדברים, אם רוצים</strong>אבישי חוזרת אליכם ומסבירה איך להשתמש.</li>
        <li><strong>מקבלים</strong>המשלוח יוצא מהמחסן של הרבלייף ישראל עד אליכם.</li>
      </ol>
    </Section>
  )
}
