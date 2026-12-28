import './Form.css'
import { useState, type FormEvent, type ReactNode } from 'react'

type Values = Record<string, string>

export function Form({
  onSubmit,
  submitLabel,
  children,
}: {
  onSubmit: (values: Values) => Promise<string | void>
  submitLabel: string
  children: ReactNode
}) {
  const [message, setMessage] = useState<{ text: string; isError: boolean }>()
  const [busy, setBusy] = useState(false)

  async function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Values
    setBusy(true)
    setMessage(undefined)
    try {
      const text = await onSubmit(values)
      if (text) setMessage({ text, isError: false })
    } catch (error) {
      setMessage({ text: (error as Error).message, isError: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    // method="post" מונע שליחת סיסמה בכתובת אם לוחצים לפני שהדף סיים להיטען
    <form method="post" onSubmit={handle}>
      {children}
      <button type="submit" disabled={busy}>
        {submitLabel}
      </button>
      {message && (
        <p role="alert" className={message.isError ? 'error' : 'success'}>
          {message.text}
        </p>
      )}
    </form>
  )
}

export function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label>
      {label}
      <input {...props} />
    </label>
  )
}
