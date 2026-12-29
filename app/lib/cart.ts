import { useSyncExternalStore } from 'react'

/**
 * נשמרים רק מזהה וכמות. שם ומחיר מגיעים תמיד מהשרת.
 * אורח: הסל בדפדפן בלבד. משתמש מחובר: גם בחשבון, והדפדפן הוא עותק.
 */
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

function store(cart: Cart) {
  memory = JSON.stringify(cart)
  try {
    localStorage.setItem(KEY, memory)
  } catch {
    /* הסל נשמר בזיכרון עד רענון */
  }
  window.dispatchEvent(new Event(EVENT))
}

// ---------- סנכרון עם החשבון ----------

/** של מי העותק שבדפדפן, והאם יש בו שינוי שעוד לא נשמר בשרת */
interface SyncState {
  owner: string
  dirty: boolean
}

const SYNC_KEY = 'cart-sync'
let memorySync: string | null = null
let revision = 0
let queue: Promise<void> = Promise.resolve()

function readSync(): SyncState | null {
  try {
    return JSON.parse(localStorage.getItem(SYNC_KEY) ?? 'null') as SyncState | null
  } catch {
    return JSON.parse(memorySync ?? 'null') as SyncState | null
  }
}

function writeSync(state: SyncState | null) {
  memorySync = JSON.stringify(state)
  try {
    localStorage.setItem(SYNC_KEY, memorySync)
  } catch {
    /* נשמר בזיכרון */
  }
}

/** שמירות נשלחות לפי הסדר. כשלון נשאר מסומן ונשלח שוב בטעינה הבאה */
function push(owner: string) {
  queue = queue.then(async () => {
    const sent = revision
    try {
      const res = await fetch('/api/me/cart', {
        method: 'PUT',
        keepalive: true, // נשלח גם אם עוזבים את העמוד
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ userId: owner, items: read() }),
      })
      if (res.ok && sent === revision && readSync()?.owner === owner) writeSync({ owner, dirty: false })
    } catch {
      /* אין רשת */
    }
  })
  return queue
}

function save(cart: Cart) {
  revision++
  store(cart)
  const state = readSync()
  if (!state) return
  writeSync({ ...state, dirty: true })
  void push(state.owner)
}

/** נקרא בכל טעינה וכשהמשתמש המחובר משתנה */
export async function syncCart(userId: string | null) {
  let state = readSync()
  // התנתקות או משתמש אחר: הסל של הקודם לא נשאר בדפדפן
  if (state && state.owner !== userId) {
    writeSync(null)
    store({})
    state = null
  }
  if (!userId) return
  if (state?.dirty) return push(userId)

  const before = revision
  const res = await fetch('/api/me/cart').catch(() => null)
  if (!res?.ok) return
  const { items } = (await res.json()) as { items: Cart }

  if (state) {
    if (before === revision) store(items)
    return
  }
  // התחברות: סל האורח מתמזג עם הסל שבחשבון, בלי להכפיל כמויות
  const merged = { ...items }
  for (const [key, qty] of Object.entries(read())) merged[key] = Math.max(qty, merged[key] ?? 0)
  writeSync({ owner: userId, dirty: true })
  store(merged)
  return push(userId)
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
