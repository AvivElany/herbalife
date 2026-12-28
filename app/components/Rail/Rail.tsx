import '../Section/Section.css'
import './Rail.css'
import { useId, useRef, type ReactNode } from 'react'

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}

/** שורה עם גלילה צידית: מגע, מקלדת וכפתורים. בלי תנועה אוטומטית */
export function Rail({ title, more, items }: { title: string; more: ReactNode; items: { key: string; node: ReactNode }[] }) {
  const list = useRef<HTMLUListElement>(null)
  const headingId = useId()

  function scroll(direction: 1 | -1) {
    const el = list.current
    if (!el) return
    // בכתיבה מימין לשמאל "קדימה" הוא בכיוון השלילי
    const sign = getComputedStyle(el).direction === 'rtl' ? -1 : 1
    el.scrollBy({ left: sign * direction * el.clientWidth * 0.8 })
  }

  if (items.length === 0) return null

  return (
    <section className="section" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId}>{title}</h2>
        {more}
      </div>
      <div className="rail-wrap">
        <button type="button" className="rail-arrow prev" onClick={() => scroll(-1)} aria-label={`${title}: הקודמים`}>
          <Chevron direction="right" />
        </button>
        <ul className="rail" ref={list} tabIndex={0} aria-labelledby={headingId}>
          {items.map((item) => (
            <li key={item.key}>{item.node}</li>
          ))}
        </ul>
        <button type="button" className="rail-arrow next" onClick={() => scroll(1)} aria-label={`${title}: הבאים`}>
          <Chevron direction="left" />
        </button>
      </div>
    </section>
  )
}
