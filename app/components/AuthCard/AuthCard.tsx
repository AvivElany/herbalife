import './AuthCard.css'
import type { ReactNode } from 'react'

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="auth">
      <h1>{title}</h1>
      {children}
    </div>
  )
}
