import '../Card/Card.css'
import './RecommendationCard.css'
import { FaFacebook, FaInstagram, FaLinkedin, FaXTwitter } from 'react-icons/fa6'
import { SOCIAL_NETWORKS, type RecommendationData } from '../../../shared/content.ts'

const NETWORKS = {
  facebook: { label: 'פייסבוק', Icon: FaFacebook },
  instagram: { label: 'אינסטגרם', Icon: FaInstagram },
  linkedin: { label: 'לינקדאין', Icon: FaLinkedin },
  twitter: { label: 'X', Icon: FaXTwitter },
}

export function RecommendationCard({ item }: { item: RecommendationData }) {
  const links = SOCIAL_NETWORKS.filter((network) => item.socialMedia[network])
  return (
    <figure className="card recommendation">
      {item.isSample && <p className="tag">דוגמה</p>}
      <blockquote>
        <p>{item.recommendation}</p>
      </blockquote>
      <figcaption>
        {item.image && <img src={item.image} alt="" loading="lazy" />}
        <span className="name">{item.name}</span>
        {links.map((network) => {
          const { label, Icon } = NETWORKS[network]
          return (
            <a key={network} href={item.socialMedia[network]} target="_blank" rel="noopener noreferrer" aria-label={`${item.name} ב${label}`}>
              <Icon aria-hidden="true" />
            </a>
          )
        })}
      </figcaption>
    </figure>
  )
}
