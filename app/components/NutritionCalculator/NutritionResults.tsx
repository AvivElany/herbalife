import type { calculateNutrition } from '../../../shared/nutrition.ts'

export type Result = ReturnType<typeof calculateNutrition> & { toGoal: number }

// טווחי BMI המקובלים למבוגרים. הסקאלה מוצגת בין 15 ל-40
const SCALE = { min: 15, max: 40 }
const BMI_RANGES = [
  { upTo: 18.5, label: 'תת משקל', color: '#5b9bd5' },
  { upTo: 25, label: 'משקל תקין', color: '#4c9a2a' },
  { upTo: 30, label: 'עודף משקל', color: '#e0a100' },
  { upTo: Infinity, label: 'השמנה', color: '#c8452d' },
]

export function NutritionResults({ result }: { result: Result }) {
  const bmi = Number(result.bmi.toFixed(1))
  const range = BMI_RANGES.find((r) => bmi < r.upTo)!
  const marker = Math.min(100, Math.max(0, ((bmi - SCALE.min) / (SCALE.max - SCALE.min)) * 100))
  const difference = Number(Math.abs(result.toGoal).toFixed(1))

  const macros = [
    { label: 'חלבון', grams: result.protein, perGram: 4, color: '#2a6a24' },
    { label: 'שומן', grams: result.fat, perGram: 9, color: '#e0a100' },
    { label: 'פחמימות', grams: result.carbs, perGram: 4, color: '#78be20' },
  ].map((m) => ({ ...m, percent: Math.round(((m.grams * m.perGram) / result.calories) * 100) }))

  return (
    <section className="calc-results">
      <h2 className="sr-only">התוצאות שלך</h2>

      {/* ---------- קלוריות ---------- */}
      <div className="calories">
        <p>קלוריות ביום</p>
        <p>
          <strong>{Math.round(result.calories).toLocaleString('he-IL')}</strong> קק"ל
        </p>
      </div>

      <p className="bmr">
        <span>
          BMR <small>קצב חילוף חומרים במנוחה</small>
        </span>
        <span>
          <strong>{Math.round(result.bmr).toLocaleString('he-IL')}</strong> קק"ל
        </span>
      </p>

      {/* ---------- חלוקה לאבות מזון ---------- */}
      <div className="macro-bar" aria-hidden="true">
        {macros.map((m) => (
          <span key={m.label} style={{ flexGrow: m.percent, background: m.color }} />
        ))}
      </div>
      <ul className="macros">
        {macros.map((m) => (
          <li key={m.label} style={{ borderTopColor: m.color }}>
            <span>{m.label}</span>
            <strong>{Math.round(m.grams)}</strong>
            <small>גרם · {m.percent}%</small>
          </li>
        ))}
      </ul>

      {/* ---------- BMI ---------- */}
      <div className="bmi">
        <p>
          BMI <strong>{bmi.toFixed(1)}</strong>
          <span style={{ borderColor: range.color }}>{range.label}</span>
        </p>
        <div className="bmi-scale" aria-hidden="true">
          {BMI_RANGES.map((r, i) => (
            <span key={r.label} style={{ flexGrow: Math.min(r.upTo, SCALE.max) - (BMI_RANGES[i - 1]?.upTo ?? SCALE.min), background: r.color }} />
          ))}
          <i style={{ insetInlineStart: `${marker}%` }} />
        </div>
      </div>

      <p className="goal">
        {difference === 0 ? (
          'המשקל הנוכחי שווה למשקל היעד.'
        ) : (
          <>
            כדי להגיע למשקל היעד צריך {result.toGoal < 0 ? 'לרדת' : 'לעלות'} <strong>{difference} ק"ג</strong>.
          </>
        )}
      </p>
    </section>
  )
}
