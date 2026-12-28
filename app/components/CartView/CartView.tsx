import './CartView.css'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { SHIPPING, whatsappLink } from '../../../shared/business.ts'
import { formatPrice, type ProductCardData } from '../../../shared/catalog.ts'
import { setQuantity, useCart } from '../../lib/cart.ts'
import { QuantityPicker } from '../QuantityPicker/QuantityPicker.tsx'
import { FaRegTrashAlt } from "react-icons/fa";


export function CartView({ products }: { products: ProductCardData[] }) {
  const cart = useCart()

  // מוצר שהוסר מהקטלוג יוצא גם מהסל
  useEffect(() => {
    for (const id of Object.keys(cart ?? {})) if (!products.some((p) => p.id === id)) setQuantity(id, 0)
  }, [cart, products])

  if (!cart) return <p>טוען את הסל...</p>
  const lines = products.filter((p) => cart[p.id]).map((p) => ({ product: p, qty: cart[p.id]! }))
  if (lines.length === 0) {
    return (
      <p>
        הסל ריק. <Link to="/he/products">לכל המוצרים</Link>
      </p>
    )
  }

  const subtotal = lines.reduce((sum, line) => sum + line.product.salePrice * line.qty, 0)
  const shipping = subtotal > SHIPPING.freeFrom * 100 ? 0 : SHIPPING.fee * 100
  const message = [
    'היי אבישי, אשמח להזמין:',
    ...lines.map((l) => `${l.product.name} × ${l.qty}`),
    `משלוח: ${formatPrice(shipping)}`,
    `סה"כ: ${formatPrice(subtotal + shipping)}`,
  ].join('\n')

  return (
    <div className="cart">
      <ul className="cart-lines">
        {lines.map(({ product, qty }) => (
          <li key={product.id}>
            <div>
              <strong>{product.name}</strong>
              <span>{formatPrice(product.salePrice)} ליחידה</span>
            </div>
            <QuantityPicker value={qty} onChange={(n) => setQuantity(product.id, n)} label={`כמות: ${product.name}`} />
            <span>{formatPrice(product.salePrice * qty)}</span>
            <button type="button" className="link" onClick={() => setQuantity(product.id, 0)}>
              <FaRegTrashAlt /> <span className="sr-only"> של {product.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <dl className="cart-summary">
        <dt>מוצרים</dt>
        <dd>{formatPrice(subtotal)}</dd>
        <dt>משלוח</dt>
        <dd>{shipping ? formatPrice(shipping) : 'חינם'}</dd>
        <dt>סה"כ</dt>
        <dd>{formatPrice(subtotal + shipping)}</dd>
      </dl>
      <p>תשלום באתר עדיין לא פעיל. שולחים את ההזמנה לאבישי, והיא חוזרת אליכם להשלמת התשלום והמשלוח.</p>
      {whatsappLink() ? (
        <a className="button" href={`${whatsappLink()}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
          שליחת ההזמנה בווטסאפ
        </a>
      ) : (
        <Link className="button" to="/he/contact">
          ליצירת קשר
        </Link>
      )}
    </div>
  )
}
