import './ProductDialog.css'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { SHIPPING } from '../../../shared/business.ts'
import { CATEGORIES, type ProductCardData } from '../../../shared/catalog.ts'
import { addToCart, setQuantity, useCart } from '../../lib/cart.ts'
import { Prices } from '../ProductCard/Prices.tsx'
import { ProductImage } from '../ProductCard/ProductImage.tsx'
import { QuantityPicker } from '../QuantityPicker/QuantityPicker.tsx'

/** חלון צף עם פרטי המוצר. dialog של הדפדפן: מלכודת מיקוד, Escape והחזרת מיקוד */
export function ProductDialog({ product, onClose }: { product: ProductCardData; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const navigate = useNavigate()
  const cart = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState('')

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  const close = () => dialog.current?.close()

  function add() {
    addToCart(product.id, qty)
    setAdded(`${qty} × ${product.name} נוסף לסל`)
  }

  function buyNow() {
    // לא מוסיפים פעמיים אם המוצר כבר הוסף מהחלון הזה
    setQuantity(product.id, Math.max(cart?.[product.id] ?? 0, qty))
    close()
    navigate('/he/cart')
  }

  return (
    <dialog
      ref={dialog}
      className="product-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="product-dialog-body">
        <button type="button" className="product-dialog-close" onClick={close} aria-label="סגירה">
          ×
        </button>
        <ProductImage product={product} />
        <div>
          <p className="tag">
            {CATEGORIES[product.category]}
            {product.isSample && ' · דוגמה'}
          </p>
          <h2 id={titleId}>{product.name}</h2>
          <p>{product.description || product.summary}</p>
          <Prices sale={product.salePrice} list={product.listPrice} />
          <p className="product-dialog-shipping">
            משלוח {SHIPPING.fee} ₪, חינם בהזמנה מעל {SHIPPING.freeFrom} ₪. אספקה עד {SHIPPING.businessDays} ימי עסקים.
          </p>
          <QuantityPicker value={qty} onChange={setQty} label={`כמות: ${product.name}`} />
          <p className="actions">
            <button type="button" onClick={add}>
              הוספה לסל
            </button>
            <button type="button" className="button secondary" onClick={buyNow}>
              קנייה מהירה
            </button>
          </p>
          <p role="status" className="success">
            {added && (
              <>
                {added}. <Link to="/he/cart">לצפייה בסל</Link>
              </>
            )}
          </p>
        </div>
      </div>
    </dialog>
  )
}
