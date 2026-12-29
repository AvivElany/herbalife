import { useState } from 'react'
import { formatDay, type WeightEntry } from '../../../shared/progress.ts'

const W = 400
const H = 220
const PAD = { top: 16, right: 16, bottom: 26, left: 38 }

/** גרף קו של המשקל לאורך זמן, עם קו יעד. הזמן מתקדם משמאל לימין */
export function WeightChart({ entries, goal }: { entries: WeightEntry[]; goal: number | null }) {
  const [active, setActive] = useState<number | null>(null)

  const times = entries.map((e) => Date.parse(e.date))
  const values = [...entries.map((e) => e.kg), ...(goal === null ? [] : [goal])]
  const low = Math.floor(Math.min(...values) - 1)
  const high = Math.ceil(Math.max(...values) + 1)
  const span = times.at(-1)! - times[0]!
  const x = (i: number) => (span ? PAD.left + ((times[i]! - times[0]!) / span) * (W - PAD.left - PAD.right) : W / 2)
  const y = (kg: number) => PAD.top + ((high - kg) / (high - low)) * (H - PAD.top - PAD.bottom)

  const shown = entries[active ?? entries.length - 1]!

  return (
    <figure className="weight-chart">
      <figcaption>
        {formatDay(shown.date)}: <strong>{shown.kg} ק"ג</strong>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="גרף המשקל לאורך זמן. הנתונים מופיעים גם בטבלה"
        onPointerLeave={() => setActive(null)}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          const px = ((event.clientX - box.left) / box.width) * W
          setActive(entries.reduce((best, _, i) => (Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best), 0))
        }}
      >
        {[low, (low + high) / 2, high].map((tick) => (
          <g key={tick}>
            <line className="grid" x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} />
            <text x={PAD.left - 6} y={y(tick) + 4} textAnchor="end">
              {Number(tick.toFixed(1))}
            </text>
          </g>
        ))}
        {goal !== null && (
          <g>
            <line className="goal" x1={PAD.left} x2={W - PAD.right} y1={y(goal)} y2={y(goal)} />
            <text x={W - PAD.right} y={y(goal) - 5} textAnchor="end">
              {`יעד ${goal}`}
            </text>
          </g>
        )}
        {active !== null && <line className="cursor" x1={x(active)} x2={x(active)} y1={PAD.top} y2={H - PAD.bottom} />}
        <polyline className="line" points={entries.map((e, i) => `${x(i)},${y(e.kg)}`).join(' ')} />
        {entries.map((e, i) => (
          <circle key={e.date} cx={x(i)} cy={y(e.kg)} r={i === active ? 6 : 4} />
        ))}
        <text x={x(0)} y={H - 8} textAnchor={span ? 'start' : 'middle'}>
          {formatDay(entries[0]!.date)}
        </text>
        {span > 0 && (
          <text x={W - PAD.right} y={H - 8} textAnchor="end">
            {formatDay(entries.at(-1)!.date)}
          </text>
        )}
      </svg>
    </figure>
  )
}
