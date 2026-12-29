import './WeightTracker.css'
import { useState } from 'react'
import { Link, useRevalidator } from 'react-router'
import { formatDay, today, WEIGHT_LIMITS, type WeightEntry } from '../../../shared/progress.ts'
import { api } from '../../lib/api.ts'
import { Field, Form } from '../Form/Form.tsx'
import { WeightChart } from './WeightChart.tsx'

export function WeightTracker({ entries, goal, consented }: { entries: WeightEntry[]; goal: number | null; consented: boolean }) {
  const { revalidate } = useRevalidator()
  const [error, setError] = useState('')

  async function remove(path: string, question: string) {
    if (!window.confirm(question)) return
    setError('')
    try {
      await api(path, 'DELETE')
      await revalidate()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const consent = !consented && (
    <label className="check">
      <input type="checkbox" name="consent" required />
      <span>
        אני מסכים/ה שנתוני המשקל שלי יישמרו בחשבון, לפי <Link to="/he/privacy">מדיניות הפרטיות</Link>
      </span>
    </label>
  )
  const number = { type: 'number', inputMode: 'decimal', step: '0.1', min: WEIGHT_LIMITS.min, max: WEIGHT_LIMITS.max } as const
  const latest = entries.at(-1)
  const change = latest && Number((latest.kg - entries[0]!.kg).toFixed(1))
  const left = latest && goal !== null ? Number(Math.abs(latest.kg - goal).toFixed(1)) : null

  return (
    <div className="weight-tracker">
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      {latest && (
        <ul className="weight-stats">
          <li>
            משקל אחרון <strong>{latest.kg}</strong> ק"ג
          </li>
          <li>
            שינוי מההתחלה <strong dir="ltr">{change! > 0 ? `+${change}` : change}</strong> ק"ג
          </li>
          {left !== null && (
            <li>
              נשאר ליעד <strong>{left}</strong> ק"ג
            </li>
          )}
        </ul>
      )}
      {latest && <WeightChart entries={entries} goal={goal} />}

      <div className="weight-forms">
        <section>
          <h2>שקילה חדשה</h2>
          <Form
            submitLabel="שמירה"
            onSubmit={async (values) => {
              await api('/api/me/weights', 'PUT', { date: values.date, kg: Number(values.kg), consent: values.consent === 'on' })
              await revalidate()
              return 'נשמר'
            }}
          >
            <Field label="תאריך" name="date" type="date" defaultValue={today()} max={today()} required />
            <Field label='משקל (ק"ג)' name="kg" {...number} required />
            {consent}
          </Form>
        </section>
        <section>
          <h2>משקל יעד</h2>
          <Form
            key={goal}
            submitLabel="שמירת יעד"
            onSubmit={async (values) => {
              await api('/api/me/weight-goal', 'PUT', { goal: values.goal ? Number(values.goal) : null, consent: values.consent === 'on' })
              await revalidate()
              return 'נשמר'
            }}
          >
            <Field label='יעד (ק"ג)' name="goal" {...number} defaultValue={goal ?? ''} />
            {consent}
          </Form>
        </section>
      </div>

      {entries.length > 0 && (
        <details>
          <summary>כל השקילות ({entries.length})</summary>
          <table>
            <thead>
              <tr>
                <th>תאריך</th>
                <th>משקל (ק"ג)</th>
                <th>
                  <span className="sr-only">פעולות</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {entries.toReversed().map((e) => (
                <tr key={e.date}>
                  <td>{formatDay(e.date)}</td>
                  <td>{e.kg}</td>
                  <td>
                    <button type="button" className="link" onClick={() => remove(`/api/me/weights/${e.date}`, 'למחוק את השקילה?')}>
                      מחיקה
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
      {consented && (
        <p>
          <button type="button" className="link" onClick={() => remove('/api/me/weights', 'למחוק את כל נתוני המשקל והיעד?')}>
            מחיקת כל נתוני המשקל
          </button>
        </p>
      )}
    </div>
  )
}
