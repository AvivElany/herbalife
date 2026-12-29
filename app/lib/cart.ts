import { useSyncExternalStore } from 'react'

/** בדפדפן נשמרים רק מזהה וכמות. שם ומחיר מגיעים תמיד מהשרת */
export type Cart = Record<string, number>

export const MAX_QUANTITY = 99

/** מפתח שורה בסל: מזהה מוצר, ואחריו הטעם אם יש */
export const cartKey = (id: string, flavor?: string) => (flavor ? `${id}|${flavor}` : id)
export const parseCartKey = (key: string) => {
  const [id = '', ...rest] = key.split('|')
  return { id, flavor: rest.join('|') }
}
const KEY = 'cart'
const EVENT = 'cart-change'
let cachedRaw: string | null = null
let cached: Cart = {}
let memory: string | null = null // כשהדפדפן חוסם אחסון

function readRaw() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return memory
  }
}

function read(): Cart {
  const raw = readRaw()
  if (raw === cachedRaw) return cached
  cachedRaw = raw
  try {
    const entries = Object.entries(JSON.parse(raw ?? '{}') as Cart)
    cached = Object.fromEntries(entries.filter(([, qty]) => Number.isInteger(qty) && qty > 0 && qty <= MAX_QUANTITY))
  } catch {
    cached = {}
  }
  return cached
}

function save(cart: Cart) {
  memory = JSON.stringify(cart)
  try {
    localStorage.setItem(KEY, memory)
  } catch {
    /* הסל נשמר בזיכרון עד רענון */
  }
  window.dispatchEvent(new Event(EVENT))
}

export function setQuantity(id: string, qty: number) {
  const next = { ...read() }
  if (qty <= 0) delete next[id]
  else next[id] = Math.min(qty, MAX_QUANTITY)
  save(next)
}

export const addToCart = (id: string, qty: number) => setQuantity(id, (read()[id] ?? 0) + qty)

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

/** null בשרת ובטעינה הראשונה, כדי שלא יהיה פער בין השרת לדפדפן */
export const useCart = () => useSyncExternalStore<Cart | null>(subscribe, read, () => null)
