export interface Product {
  name: string
  slug: string
  startingPrice: number | 'inquire'
  description: string
  seoTitle: string
  seoDescription: string
}

export interface Location {
  name: string
  slug: string
  address: string
  city: string
  state: string
  zip: string
  phone: string
  coords: { lat: number; lng: number }
  /** Display hours, e.g. "Tuesday – Saturday, 10am – 5pm". Omit if not confirmed. */
  hours?: string
}

export interface PromotionOffer {
  value: string
  label: string
}

export type PromotionChoiceValue = 'custom' | 'inventory' | 'not-sure'

export interface PromotionChoice {
  value: PromotionChoiceValue
  title: string
  subtitle: string
}

export interface Promotion {
  /** Unique id — passed through URLs/API and used for attribution */
  id: string
  enabled: boolean
  /** ISO date (YYYY-MM-DD). Promo hides automatically after this date. */
  endsAt?: string
  label: string
  headline: string
  barText: string
  offers: PromotionOffer[]
  redeemHref: string
  redeemLabel: string
  /** Fractional discount applied to custom estimates, e.g. 0.10 */
  customDiscount: number
  couponTerms: string
  choices: PromotionChoice[]
}

export interface ProjectLink {
  label: string
  href?: string
}

export interface Project {
  slug: string
  title: string
  /** ISO date, YYYY-MM-DD */
  date: string
  published: boolean
  thumbnail: string
  video: string
  captions?: string
  pieceType?: ProjectLink
  woodSpecies?: ProjectLink
  location?: ProjectLink
  dimensions?: string
  /** Rendered description HTML */
  bodyHtml: string
  /** Plain-text description, for meta tags + structured data */
  excerpt: string
}
