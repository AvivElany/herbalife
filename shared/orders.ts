import { SHIPPING } from './business.ts'
import type { Category } from './catalog.ts'

export interface OrderItem {
  productId: string
  flavor: string
  name: string
  category: Category
  qty: number
  unitPrice: number
}

export interface Order {
  id: string
  createdAt: string
  items: OrderItem[]
  shipping: number
  total: number
}

export const shippingFor = (subtotal: number) => (subtotal > SHIPPING.freeFrom ? 0 : SHIPPING.fee)

// ---------- תזכורת לחידוש מלאי ----------

/** הערכה: כל יחידה מספיקה לחודש, ומזכירים כמה ימים לפני */
export const DAYS_PER_UNIT = 30
export const REMIND_DAYS_BEFORE = 5
const DAY = 24 * 60 * 60 * 1000

/** orders מסודרות מהחדשה לישנה. לכל מוצר קובעת ההזמנה האחרונה שלו */
export function dueForRestock(orders: Order[], now = Date.now()) {
  const seen = new Set<string>()
  const due: OrderItem[] = []
  for (const order of orders) {
    for (const item of order.items) {
      const key = `${item.productId}|${item.flavor}`
      if (seen.has(key)) continue
      seen.add(key)
      if (item.category === 'bottles') continue // בקבוק לא נגמר
      const days = (now - Date.parse(order.createdAt)) / DAY
      if (days >= item.qty * DAYS_PER_UNIT - REMIND_DAYS_BEFORE) due.push(item)
    }
  }
  return due
}
