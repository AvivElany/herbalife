import './HeroArt.css'
// איור מקורי ודקורטיבי בלבד: שמש, גבעות וכוס שייק
export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <circle cx="200" cy="200" r="190" fill="#ffffff" opacity="0.07" />
      <circle cx="200" cy="200" r="145" fill="#ffffff" opacity="0.08" />
      <circle className="float" cx="292" cy="108" r="42" fill="#ffd166" />
      <path d="M20 285c60-55 115-55 180-15s120 30 180-10c-25 82-95 130-180 130S50 345 20 285z" fill="#78be20" />
      <path d="M45 320c55-30 105-25 160 5s100 20 148-8c-32 46-88 73-153 73S80 365 45 320z" fill="#a8d86b" />
      <g className="float slow">
        <path d="M235 75l-22 70" stroke="#ffd166" strokeWidth="10" strokeLinecap="round" />
        <path d="M145 145h110l-14 140a16 16 0 01-16 15h-50a16 16 0 01-16-15z" fill="#ffffff" />
        <path d="M151 192h98l-8 93a10 10 0 01-10 9h-62a10 10 0 01-10-9z" fill="#c9e9a0" />
        <rect x="138" y="134" width="124" height="18" rx="9" fill="#e8f5d8" />
      </g>
      <g fill="#c9e9a0">
        <circle cx="86" cy="135" r="10" />
        <circle cx="112" cy="100" r="6" />
        <circle cx="325" cy="215" r="8" />
      </g>
    </svg>
  )
}
