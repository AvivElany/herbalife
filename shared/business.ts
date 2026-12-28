export const BUSINESS = {
  siteName: 'אבישי · תזונה וליווי', // שם זמני
  ownerName: 'אבישי', // שם מלא כנמו שתרצי שיופיע באתר
  dealerNumber: '', // מספר חבר הרבלייף
  address: '',
  phone: '050-6673527', 
  email: '', // כתובת מייל שאליה יגיעו הפניות מהאתר והיא תפורסם
  social: {
    facebook: '', // כתובת עמוד הפייסבוק של המפיצה
    instagram: 'https://www.instagram.com/avishayelany', // כתובת עמוד האינסטגרם של המפיצה
  },
}

export const SHIPPING = { fee: 25, freeFrom: 300, businessDays: 4 }

export const LEGAL_UPDATED = '28.12.2026'
export const TERMS_VERSION = '2026-12-28'

export const orMissing = (value: string, label: string) => value || `[להשלים: ${label}]`

const digits = (phone: string) => phone.replace(/\D/g, '')

export const telLink = () => (BUSINESS.phone ? `tel:${digits(BUSINESS.phone)}` : undefined)
export const whatsappLink = () =>
  BUSINESS.phone ? `https://wa.me/972${digits(BUSINESS.phone).replace(/^0/, '')}` : undefined
export const mailLink = (subject?: string, body?: string) => {
  if (!BUSINESS.email) return undefined
  const query = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`]
    .filter(Boolean)
    .join('&')
  return `mailto:${BUSINESS.email}${query ? `?${query}` : ''}`
}
