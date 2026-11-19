import type { Promotion } from '@/lib/types'

export const holidayPromotion: Promotion = {
  id: 'holiday-2026',
  enabled: true,
  endsAt: '2026-12-31',
  label: 'Limited Time',
  headline: 'Holiday Savings Event',
  barText: 'Up to 25% off inventory · 10% off custom',
  offers: [
    { value: 'Up to 25% off', label: 'Stock inventory' },
    { value: '10% off', label: 'Custom orders' },
  ],
  redeemHref: '/holiday-savings',
  redeemLabel: 'Redeem Offer',
  customDiscount: 0.1,
  couponTerms: 'Valid on custom orders placed through December 31, 2026.',
  choices: [
    { value: 'custom', title: '10% Off Custom Piece', subtitle: 'Design your table online and get your holiday price by email' },
    { value: 'inventory', title: 'Up to 25% Off Inventory Pieces', subtitle: 'Reserve savings on ready-to-ship pieces in our showrooms' },
    { value: 'not-sure', title: 'Not Sure Yet', subtitle: 'Tell us a little about what you’re looking for' },
  ],
}

const PROMOTIONS: Promotion[] = [holidayPromotion]

export function isPromotionActive(promo: Promotion, now = new Date()): boolean {
  if (!promo.enabled) return false
  if (!promo.endsAt) return true
  return now <= new Date(`${promo.endsAt}T23:59:59`)
}

/** Returns the promotion only if the id is known and currently active. */
export function getActivePromotion(id: unknown): Promotion | null {
  if (typeof id !== 'string') return null
  const promo = PROMOTIONS.find((p) => p.id === id)
  return promo && isPromotionActive(promo) ? promo : null
}

export const PROMO_OFFER_LABELS: Record<string, string> = {
  custom: '10% Off Custom Piece',
  inventory: 'Up to 25% Off Inventory',
  'not-sure': 'Not Sure Yet',
}

/** Furniture options on the inventory redemption form */
export const INVENTORY_FURNITURE_TYPES = [
  { value: 'dining-table', label: 'Dining Table' },
  { value: 'coffee-table', label: 'Coffee Table' },
  { value: 'kitchen-island', label: 'Kitchen Island' },
  { value: 'bar', label: 'Bar' },
  { value: 'other', label: 'Other' },
] as const

export function inventoryFurnitureLabel(value: string): string | null {
  return INVENTORY_FURNITURE_TYPES.find((t) => t.value === value)?.label ?? null
}
