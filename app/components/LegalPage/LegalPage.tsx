import type { ReactNode } from 'react'
import { LEGAL_UPDATED } from '../../../shared/business.ts'

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="prose">
      <h1>{title}</h1>
      <p className="notice">טיוטה. טרם נבדקה על ידי עורך דין. עדכון אחרון: {LEGAL_UPDATED}</p>
      {children}
    </article>
  )
}
