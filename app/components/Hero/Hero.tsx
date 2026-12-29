import './Hero.css'
import { Link } from 'react-router'
import { HeroArt } from './HeroArt.tsx'

export function Hero({ discount }: { discount: number }) {
  return (
    <section className="hero">
      <div className="hero-text">
        <p className="eyebrow">מפיצה עצמאית של הרבלייף</p>
        <h1>
          תזונה מאוזנת <em>עם ליווי אישי</em>
        </h1>
        <p>מוצרי תזונה עם משלוח עד הבית, ומישהי שאפשר לדבר איתה לפני הקנייה ואחריה.</p>
        {discount > 0 && <p className="deal">כ-{discount}% הנחה ממחיר המחירון</p>}
        <p className="actions">
          <Link to="/he/products" className="button on-dark">
            לכל המוצרים
          </Link>
          <Link to="/he/contact" className="button ghost">
            לדבר עם אבישי
          </Link>
        </p>
      </div>
      <HeroArt />
    </section>
  )
}
