import { data, redirect } from 'react-router'
import { AppError } from '../../server/lib/errors.ts'

/** מריץ קריאת service מתוך loader ומתרגם שגיאות הרשאה לתגובות HTTP */
export async function guarded<T>(run: () => Promise<T>) {
  try {
    return await run()
  } catch (error) {
    if (!(error instanceof AppError)) throw error
    if (error.status === 401) throw redirect('/he/login')
    throw data(error.message, { status: error.status })
  }
}
