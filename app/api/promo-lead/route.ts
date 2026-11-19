import { Resend } from 'resend'
import { headers } from 'next/headers'
import { checkRateLimit } from '@/lib/rateLimit'
import { getActivePromotion, inventoryFurnitureLabel, PROMO_OFFER_LABELS } from '@/lib/promotions'
import { locations } from '@/lib/locations'
import { sanitizeAttribution } from '@/lib/attribution'
import {
  buildPromoLeadCustomerEmailHtml,
  buildPromoLeadTeamEmailHtml,
  type PromoLeadData,
} from '@/lib/emails/PromoLeadEmails'

const ALLOWED_OFFERS = new Set(['inventory', 'not-sure'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function sanitizeHeader(s: string) {
  return s.replace(/[\r\n\0]/g, '').trim()
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

export async function POST(request: Request) {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0] ?? 'unknown'
  if (!checkRateLimit(ip, 10, 60_000)) {
    return Response.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const body = await request.json()

    // Honeypot — bots fill this, humans never see it
    if (body.website) {
      return Response.json({ success: true })
    }

    const promo = getActivePromotion(body.promoId)
    if (!promo) {
      return Response.json({ error: 'This offer is no longer available.' }, { status: 410 })
    }

    const data: PromoLeadData = {
      name: str(body.name),
      email: str(body.email),
      phone: str(body.phone),
      showroom: str(body.showroom),
      comments: str(body.comments).slice(0, 5000),
      // Only accept known options; ignored for "not sure" leads
      furnitureType:
        body.offer === 'inventory' && inventoryFurnitureLabel(str(body.furnitureType)) ? str(body.furnitureType) : '',
      offer: body.offer,
    }

    if (
      data.name.length < 2 ||
      !EMAIL_RE.test(data.email) ||
      !data.phone ||
      !ALLOWED_OFFERS.has(data.offer) ||
      !locations.some((l) => l.slug === data.showroom)
    ) {
      return Response.json({ error: 'Please complete all required fields.' }, { status: 400 })
    }

    const resend = new Resend(process.env.RESEND_API_KEY)

    await resend.emails.send({
      from: 'Green Mountain Tableworx <estimates@greenmountaintable.com>',
      to: ['jamie@greenmountaintable.com', 'nikki@greenmountaintable.com', 'contact@inboundnh.com'],
      replyTo: data.email,
      subject: `[Holiday Promo] ${PROMO_OFFER_LABELS[data.offer]} — ${sanitizeHeader(data.name)}`,
      html: buildPromoLeadTeamEmailHtml(data, promo, sanitizeAttribution(body.attribution)),
    })

    await resend.emails.send({
      from: 'Green Mountain Tableworx <estimates@greenmountaintable.com>',
      to: data.email,
      subject: `Your ${promo.headline} Savings — Green Mountain Tableworx`,
      html: buildPromoLeadCustomerEmailHtml(data, promo),
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('Promo lead error:', error)
    return Response.json(
      { error: 'Failed to submit. Please try again or call us directly.' },
      { status: 500 }
    )
  }
}
