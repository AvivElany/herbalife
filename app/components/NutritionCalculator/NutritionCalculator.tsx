import './NutritionCalculator.css'
import { useState } from 'react'
import { calculateNutrition, type Gender } from '../../../shared/nutrition.ts'
import { Field, Form } from '../Form/Form.tsx'
import { NutritionResults, type Result } from './NutritionResults.tsx'

export function NutritionCalculator() {
  const [result, setResult] = useState<Result>()

  return (
    <div className="calculator">
      <section className="calc-panel">
        <h2>הפרטים שלך</h2>
        <Form
          submitLabel="חישוב"
          onSubmit={async (values) => {
            const weight = Number(values.weight)
            setResult({
              ...calculateNutrition({ gender: values.gender as Gender, age: Number(values.age), height: Number(values.height), weight }),
              toGoal: Number(values.goalWeight) - weight,
            })
          }}
        >
          <fieldset>
            <legend>מין</legend>
            <label>
              <input type="radio" name="gender" value="female" required />
              <span>אישה</span>
            </label>
            <label>
              <input type="radio" name="gender" value="male" />
              <span>גבר</span>
            </label>
          </fieldset>
          <div className="pair">
            <Field label="גיל" name="age" type="number" inputMode="numeric" min="18" max="100" required />
            <Field label='גובה (ס"מ)' name="height" type="number" inputMode="decimal" min="100" max="250" step="any" required />
          </div>
          <div className="pair">
            <Field label='משקל נוכחי (ק"ג)' name="weight" type="number" inputMode="decimal" min="30" max="300" step="any" required />
            <Field label='משקל יעד (ק"ג)' name="goalWeight" type="number" inputMode="decimal" min="30" max="300" step="any" required />
          </div>
        </Form>
      </section>

      <div className="calc-panel" aria-live="polite">
        {result ? (
          <NutritionResults result={result} />
        ) : (
          <div className="calc-empty">
            <h2>התוצאות יופיעו כאן</h2>
            <p>ממלאים את הפרטים ולוחצים על "חישוב".</p>
          </div>
        )}
      </div>
    </div>
  )
}
