import { BUSINESS, mailLink, orMissing, telLink, whatsappLink } from '../../../shared/business.ts'

export function ContactList() {
  return (
    <ul>
      <li>
        טלפון: {telLink() ? <a href={telLink()} dir="ltr">{BUSINESS.phone}</a> : orMissing('', 'טלפון')}
      </li>
      {whatsappLink() && (
        <li>
          <a href={whatsappLink()}>שליחת הודעת ווטסאפ</a>
        </li>
      )}
      <li>
        מייל: {mailLink() ? <a href={mailLink()}>{BUSINESS.email}</a> : orMissing('', 'מייל')}
      </li>
      <li>כתובת: {orMissing(BUSINESS.address, 'כתובת')}</li>
    </ul>
  )
}
