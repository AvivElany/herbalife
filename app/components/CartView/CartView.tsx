import './CartView.css'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { whatsappLink } from '../../../shared/business.ts'
import { formatPrice, unitPrice, type ProductCardData } from '../../../shared/catalog.ts'
import { shippingFor } from '../../../shared/orders.ts'
import { api } from '../../lib/api.ts'
import { parseCartKey, setQuantity, useCart } from '../../lib/cart.ts'
import { QuantityPicker } from '../QuantityPicker/QuantityPicker.tsx'
import { FaRegTrashAlt } from "react-icons/fa";


export function CartView({ products, canSave }: { products: ProductCardData[]; canSave: boolean }) {
  const cart = useCart()
  const [saveError, setSaveError] = useState('')

  // שורה בסל היא מוצר וטעם. מוצר או טעם שהוסרו מהקטלוג יוצאים גם מהסל
  const lines = Object.entries(cart ?? {}).map(([key, qty]) => {
    const { id, flavor } = parseCartKey(key)
    const product = products.find((p) => p.id === id && (!flavor || p.flavors.some((f) => f.name === flavor)))
    return { key, qty, product, name: product && (flavor ? `${product.name} (${flavor})` : product.name) }
  })
  const stale = lines.filter((l) => !l.product).map((l) => l.key).join('\n')
  useEffect(() => {
    if (stale) for (const key of stale.split('\n')) setQuantity(key, 0)
  }, [stale])

  if (!cart) return <p>טוען את הסל...</p>
  const valid = lines.flatMap((l) => (l.product ? [{ ...l, product: l.product }] : []))
  if (valid.length === 0) {
    return (
      <p>
        הסל ריק. <Link to="/he/products">לכל המוצרים</Link>
      </p>
    )
  }

  const subtotal = valid.reduce((sum, line) => sum + unitPrice(line.product) * line.qty, 0)
  const shipping = shippingFor(subtotal)
  const message = [
    'היי אבישי, אשמח להזמין:',
    ...valid.map((l) => `${l.name} × ${l.qty}`),
    `משלוח: ${formatPrice(shipping)}`,
    `סה"כ: ${formatPrice(subtotal + shipping)}`,
  ].join('\n')

  // ההזמנה נשמרת בהיסטוריה ברגע ששולחים אותה. הקישור לווטסאפ נפתח בלי להמתין
  function saveOrder() {
    setSaveError('')
    const items = Object.fromEntries(valid.map((l) => [l.key, l.qty]))
    api('/api/me/orders', 'POST', { items }).catch(() => setSaveError('ההזמנה לא נשמרה בהיסטוריה. אפשר לשלוח שוב.'))
  }

  return (
    <div className="cart">
      <ul className="cart-lines">
        {valid.map(({ key, name, product, qty }) => (
          <li key={key}>
            <div>
              <strong>{name}</strong>
              <span>{formatPrice(unitPrice(product))} ליחידה</span>
            </div>
            <QuantityPicker value={qty} onChange={(n) => setQuantity(key, n)} label={`כמות: ${name}`} />
            <span>{formatPrice(unitPrice(product) * qty)}</span>
            <button type="button" className="link" onClick={() => setQuantity(key, 0)}>
              <FaRegTrashAlt /> <span className="sr-only">הסרת {name}</span>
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
        <a className="button" href={`${whatsappLink()}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" onClick={canSave ? saveOrder : undefined}>
          שליחת ההזמנה בווטסאפ
        </a>
      ) : (
        <Link className="button" to="/he/contact">
          ליצירת קשר
        </Link>
      )}
      {canSave ? (
        <p>
          ההזמנה נשמרת ב<Link to="/he/orders">הזמנות שלי</Link>.
        </p>
      ) : (
        <p>
          <Link to="/he/login">התחברו</Link> כדי לשמור היסטוריית הזמנות ולהזמין שוב בלחיצה.
        </p>
      )}
      {saveError && (
        <p role="alert" className="error">
          {saveError}
        </p>
      )}
    </div>
  )
}
