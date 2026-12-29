import mongoose from 'mongoose'
import { unitPrice } from '../../shared/catalog.ts'
import { dueForRestock, shippingFor, type Order as OrderData, type OrderItem } from '../../shared/orders.ts'
import type { SessionUser } from '../../shared/roles.ts'
import { AppError } from '../lib/errors.ts'
import { Order } from '../models/order.ts'
import { User } from '../models/user.ts'
import { requireRole } from './access.ts'
import type { CartItems } from './cart.ts'
import { listProducts } from './catalog.ts'

const SAME_ORDER_MS = 10 * 60 * 1000

/** השם והמחיר נלקחים מהקטלוג, לא מהדפדפן */
export async function createOrder(actor: SessionUser | null, cart: CartItems) {
  const me = requireRole(actor, 'customer')
  const products = new Map((await listProducts()).map((p) => [p.id, p]))
  const items: OrderItem[] = Object.entries(cart).flatMap(([key, qty]) => {
    const [productId = '', ...rest] = key.split('|')
    const flavor = rest.join('|')
    const product = products.get(productId)
    if (!product || (flavor && !product.flavors.some((f) => f.name === flavor))) return []
    return [{ productId, flavor, name: product.name, category: product.category, qty, unitPrice: unitPrice(product) }]
  })
  if (items.length === 0) throw new AppError(400, 'אין בסל מוצרים זמינים')

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0)
  const shipping = shippingFor(subtotal)

  // לחיצה חוזרת על אותה הזמנה לא יוצרת כפילות
  const last = await Order.findOne({ userId: me.id }).sort({ createdAt: -1 }).lean()
  const signature = (list: OrderItem[]) => list.map((i) => `${i.productId}|${i.flavor}|${i.qty}`).sort().join()
  if (last && Date.now() - last.createdAt.getTime() < SAME_ORDER_MS && signature(last.items) === signature(items)) return

  await Order.create({ userId: me.id, items, shipping, total: subtotal + shipping })
}

export async function listOrders(actor: SessionUser | null): Promise<OrderData[]> {
  const me = requireRole(actor, 'customer')
  const orders = await Order.find({ userId: me.id }).sort({ createdAt: -1 }).limit(50).lean()
  return orders.map((o) => ({
    id: String(o._id),
    createdAt: o.createdAt.toISOString(),
    items: o.items.map(({ productId, flavor, name, category, qty, unitPrice }) => ({ productId, flavor, name, category, qty, unitPrice })),
    shipping: o.shipping,
    total: o.total,
  }))
}

export async function removeOrder(actor: SessionUser | null, id: string) {
  const me = requireRole(actor, 'customer')
  // הסינון לפי userId מונע מחיקת הזמנה של משתמש אחר
  const removed = mongoose.isValidObjectId(id) && (await Order.findOneAndDelete({ _id: id, userId: me.id }))
  if (!removed) throw new AppError(404, 'ההזמנה לא נמצאה')
}

export async function remindersEnabled(actor: SessionUser | null) {
  const me = requireRole(actor, 'customer')
  const user = await User.findById(me.id, { restockReminders: 1 }).lean()
  return user?.restockReminders !== false
}

export async function setReminders(actor: SessionUser | null, enabled: boolean) {
  const me = requireRole(actor, 'customer')
  await User.updateOne({ _id: me.id }, { restockReminders: enabled })
}

export async function restockDue(actor: SessionUser | null) {
  if (!(await remindersEnabled(actor))) return []
  return dueForRestock(await listOrders(actor))
}
