import './OrderHistory.css'
import { useState } from 'react'
import { Link, useNavigate, useRevalidator } from 'react-router'
import { formatPrice } from '../../../shared/catalog.ts'
import { DAYS_PER_UNIT, type Order, type OrderItem } from '../../../shared/orders.ts'
import { api } from '../../lib/api.ts'
import { addToCart, cartKey } from '../../lib/cart.ts'

const itemName = (i: OrderItem) => (i.flavor ? `${i.name} (${i.flavor})` : i.name)
const orderDate = (iso: string) => new Date(iso).toLocaleDateString('he-IL', { timeZone: 'Asia/Jerusalem' })

export function OrderHistory({ orders, due, reminders }: { orders: Order[]; due: OrderItem[]; reminders: boolean }) {
  const navigate = useNavigate()
  const { revalidate } = useRevalidator()
  const [error, setError] = useState('')

  function reorder(items: OrderItem[]) {
    for (const item of items) addToCart(cartKey(item.productId, item.flavor), item.qty)
    void navigate('/he/cart')
  }

  async function run(action: () => Promise<void>) {
    setError('')
    try {
      await action()
      await revalidate()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="orders">
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      {/* ---------- תזכורת לחידוש מלאי ---------- */}
      {due.length > 0 && (
        <section className="restock">
          <h2>כנראה עומדים להיגמר</h2>
          <ul>
            {due.map((item) => (
              <li key={cartKey(item.productId, item.flavor)}>{itemName(item)}</li>
            ))}
          </ul>
          <button type="button" onClick={() => reorder(due)}>
            הוספה לסל
          </button>
        </section>
      )}
      <label className="check">
        <input
          type="checkbox"
          checked={reminders}
          onChange={(e) => {
            const enabled = e.target.checked
            void run(() => api('/api/me/reminders', 'PUT', { enabled }))
          }}
        />
        להזכיר לי כשמוצר עומד להיגמר (הערכה של {DAYS_PER_UNIT} יום ליחידה)
      </label>

      {/* ---------- היסטוריה ---------- */}
      {orders.length === 0 && (
        <p>
          עדיין אין הזמנות. הזמנה נשמרת כאן כששולחים אותה בווטסאפ מהסל. <Link to="/he/products">לכל המוצרים</Link>
        </p>
      )}
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id}>
            <h2>
              {orderDate(order.createdAt)} <span>{formatPrice(order.total)}</span>
            </h2>
            <ul>
              {order.items.map((item) => (
                <li key={cartKey(item.productId, item.flavor)}>
                  {itemName(item)} × {item.qty}
                  <span>{formatPrice(item.unitPrice * item.qty)}</span>
                </li>
              ))}
              <li>
                משלוח <span>{order.shipping ? formatPrice(order.shipping) : 'חינם'}</span>
              </li>
            </ul>
            <p className="actions">
              <button type="button" onClick={() => reorder(order.items)}>
                להזמין שוב
              </button>
              <button
                type="button"
                className="link"
                onClick={() => {
                  if (window.confirm('למחוק את ההזמנה מההיסטוריה?')) void run(() => api(`/api/me/orders/${order.id}`, 'DELETE'))
                }}
              >
                מחיקה מההיסטוריה
              </button>
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
