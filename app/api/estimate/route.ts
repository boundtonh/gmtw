import { Resend } from 'resend'
import { headers } from 'next/headers'
import { checkRateLimit } from '@/lib/rateLimit'
import { buildTeamEmailHtml } from '@/lib/emails/EstimateEmailTeam'
import { buildCustomerEmailHtml } from '@/lib/emails/EstimateEmailCustomer'
import { getActivePromotion } from '@/lib/promotions'
import { sanitizeAttribution } from '@/lib/attribution'

function sanitizeHeader(s: string) {
  return s.replace(/[\r\n\0]/g, '').trim()
}

// Tier 2 (premium/exotic) species — everything else is Tier 1
const TIER2_SPECIES = new Set(['buckeye-burl', 'claro-walnut', 'olivewood', 'monkey-pod'])

const HANDCRAFTED_WOOD_BASES = new Set(['slab-post-trestle', 'arch-trestle', 'stump-base', 'classic-turned-legs'])

interface ItemizedLine {
  label: string
  price: number
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function calculatePrice(data: any) {
  const sqFt = ((data.length || 0) * (data.width || 0)) / 144
  const linearFeet = (data.length || 0) / 12

  const itemized: ItemizedLine[] = []

  // Base: wood slab by square footage
  const woodRate = TIER2_SPECIES.has(data.woodSpecies) ? 225 : 168
  const woodCost = sqFt * woodRate
  let subtotal = woodCost
  itemized.push({ label: 'Wood Slab', price: Math.round(woodCost) })

  // Resin pricing — ocean style and basic river apply even without a resin color selection
  const colorLabel = (data.epoxyColor && data.epoxyColor !== 'none')
    ? data.epoxyColor.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())
    : null

  if (data.backgroundColor === 'ocean-style') {
    const resinCost = 75 * linearFeet
    const oceanUpcharge = (subtotal + resinCost) * 0.10
    subtotal += resinCost + oceanUpcharge
    const label = colorLabel ? `Resin — ${colorLabel} / Ocean Style` : 'Resin — Ocean Style'
    itemized.push({ label, price: Math.round(resinCost + oceanUpcharge) })
  } else if (data.backgroundColor === 'basic-river') {
    const resinCost = 75 * linearFeet
    subtotal += resinCost
    const label = colorLabel ? `Resin — ${colorLabel} / Basic River` : 'Resin — Basic River'
    itemized.push({ label, price: Math.round(resinCost) })
  } else if (colorLabel) {
    // Other themes only apply if a resin color was chosen
    if (data.backgroundColor === 'media-style') {
      const resinCost = 90 * linearFeet
      subtotal += resinCost
      itemized.push({ label: `Resin — ${colorLabel} / Media Style`, price: Math.round(resinCost) })
    } else if (data.backgroundColor === 'artisan-series') {
      const resinCost = 125 * linearFeet
      subtotal += resinCost
      itemized.push({ label: `Resin — ${colorLabel} / Artisan Style`, price: Math.round(resinCost) })
    } else {
      const resinCost = 75 * linearFeet
      subtotal += resinCost
      itemized.push({ label: `Resin — ${colorLabel}`, price: Math.round(resinCost) })
    }
  }

  // Round/oval upcharge if diameter > 60"
  if ((data.tableShape === 'circle' || data.tableShape === 'oval') && (data.length || 0) > 60) {
    subtotal += 200
    itemized.push({ label: 'Round/Oval Shape Upcharge', price: 200 })
  }

  // Handcrafted wood base upcharge
  if (HANDCRAFTED_WOOD_BASES.has(data.tableBase)) {
    subtotal += 600
    itemized.push({ label: 'Handcrafted Wood Base', price: 600 })
  }

  return {
    min: Math.round(subtotal * 0.90),
    max: Math.round(subtotal * 1.10),
    itemized,
  }
}

export async function POST(request: Request) {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0] ?? 'unknown'
  if (!checkRateLimit(ip, 10, 60_000)) {
    return Response.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const data = await request.json()

    // Honeypot — bots fill this, humans never see it
    if (data.website) {
      return Response.json({ success: true, message: 'Your estimate request has been received!' })
    }

    // Validate required fields
    if (!data.email || !data.name || !data.phone) {
      return Response.json(
        { error: 'Missing required fields: email, name, phone' },
        { status: 400 }
      )
    }

    const quotePrice = calculatePrice(data)

    // Promo is validated server-side — the client can't grant itself a discount
    const promo = getActivePromotion(data.promo)
    const promoQuote = promo
      ? {
          promo,
          min: Math.round(quotePrice.min * (1 - promo.customDiscount)),
          max: Math.round(quotePrice.max * (1 - promo.customDiscount)),
        }
      : null

    // Send one team email with CC
    const resend = new Resend(process.env.RESEND_API_KEY)
    await resend.emails.send({
      from: 'Green Mountain Tableworx <estimates@greenmountaintable.com>',
      to: 'jamie@greenmountaintable.com',
      cc: ['nikki@greenmountaintable.com', 'contact@inboundnh.com'],
      subject: `${promo ? '[Holiday Promo] ' : ''}New Estimate Request — ${sanitizeHeader(data.name)}`,
      html: buildTeamEmailHtml(data, quotePrice, promoQuote, sanitizeAttribution(data.attribution)),
    })

    // Send email to customer
    await resend.emails.send({
      from: 'Green Mountain Tableworx <estimates@greenmountaintable.com>',
      to: data.email,
      subject: promo
        ? `Your Green Mountain Tableworx Estimate + ${Math.round(promo.customDiscount * 100)}% Holiday Savings`
        : 'Your Green Mountain Tableworx Estimate',
      html: buildCustomerEmailHtml(data, quotePrice, promoQuote),
    })

    return Response.json({
      success: true,
      message: 'Your estimate request has been received!',
      estimatedPrice: quotePrice,
    })
  } catch (error) {
    console.error('Estimate email error:', error)
    return Response.json(
      { error: 'Failed to send estimate. Please try again or contact us directly.' },
      { status: 500 }
    )
  }
}
