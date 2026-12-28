import './PageLayout.css'
import type { ReactNode, Ref } from 'react'

export function PageLayout({ ref, children }: { ref: Ref<HTMLElement>; children: ReactNode }) {
  return (
    <main id="main" className="wrap page" ref={ref} tabIndex={-1}>
      {children}
    </main>
  )
}
