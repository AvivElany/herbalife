export interface WeightEntry {
  /** YYYY-MM-DD */
  date: string
  kg: number
}

export const WEIGHT_LIMITS = { min: 30, max: 300 }

export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })

export const formatDay = (date: string) => date.split('-').reverse().join('.')
