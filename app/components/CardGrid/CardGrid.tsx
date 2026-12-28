import './CardGrid.css'
import type { ReactNode } from 'react'

export function CardGrid({ items }: { items: { key: string; node: ReactNode }[] }) {
  return (
    <ul className="grid">
      {items.map((item) => (
        <li key={item.key}>{item.node}</li>
      ))}
    </ul>
  )
}
