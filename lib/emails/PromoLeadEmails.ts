import type { Location, Promotion } from '@/lib/types'
import { locations } from '@/lib/locations'
import { inventoryFurnitureLabel, PROMO_OFFER_LABELS } from '@/lib/promotions'
import { buildAttributionHtml, type Attribution } from '@/lib/attribution'

export interface PromoLeadData {
  name: string
  email: string
  phone: string
  showroom: string
  comments?: string
  furnitureType?: string
  offer: 'inventory' | 'not-sure'
}

function escape(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function findShowroom(slug: string): Location | undefined {
  return locations.find((l) => l.slug === slug)
}

/** Shared highlighted banner used in all team emails for promo leads */
export function promoSourceBannerHtml(promo: Promotion, offerLabel: string): string {
  return `
    <div style="background:#009440;color:#FFFFFF;padding:14px 18px;border-radius:6px;margin:0 0 24px 0;font-family:Arial,sans-serif">
      <p style="margin:0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;opacity:0.85">Lead source</p>
      <p style="margin:4px 0 0 0;font-size:17px;font-weight:bold">${escape(promo.headline)} — ${escape(offerLabel)}</p>
    </div>`
}

export function buildPromoLeadTeamEmailHtml(
  data: PromoLeadData,
  promo: Promotion,
  attribution: Attribution | null = null
): string {
  const showroom = findShowroom(data.showroom)
  const offerLabel = PROMO_OFFER_LABELS[data.offer]
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family:Arial,sans-serif;background:#FAFAF7;margin:0;padding:0">
  <div style="max-width:700px;margin:0 auto;padding:40px 20px">
    ${promoSourceBannerHtml(promo, offerLabel)}
    <h1 style="color:#1A3D21;font-size:24px;margin:0 0 20px 0">New Holiday Savings Lead</h1>
    <p><strong>Name:</strong> ${escape(data.name)}</p>
    <p><strong>Email:</strong> ${escape(data.email)}</p>
    <p><strong>Phone:</strong> ${escape(data.phone)}</p>
    <p><strong>Preferred Showroom:</strong> ${showroom ? `${showroom.city}, ${showroom.state}` : '—'}</p>
    <p><strong>Offer Selected:</strong> ${escape(offerLabel)}</p>
    <hr style="border:none;border-top:1px solid #C8DFC0;margin:24px 0" />
    ${data.offer === 'inventory' ? `<p><strong>Furniture Type:</strong> ${escape(inventoryFurnitureLabel(data.furnitureType ?? '') ?? 'Not selected')}</p>` : ''}
    <h3 style="color:#1A3D21">${data.offer === 'inventory' ? 'Furniture Details' : 'Comments'}</h3>
    <p>${data.comments ? escape(data.comments).replace(/\n/g, '<br />') : '<em>None provided</em>'}</p>
    ${attribution ? buildAttributionHtml(attribution) : ''}
  </div>
</body>
</html>`.trim()
}

export function buildPromoLeadCustomerEmailHtml(data: PromoLeadData, promo: Promotion): string {
  const showroom = findShowroom(data.showroom)
  const intro =
    data.offer === 'inventory'
      ? 'Your holiday savings of <strong>up to 25% off</strong> select in-stock pieces have been noted.'
      : `Your interest in our <strong>${escape(promo.headline)}</strong> has been noted.`

  return `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background-color:#F7F5F0;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F7F5F0;">
    <tr>
      <td align="center" style="padding:20px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;">
          <tr>
            <td style="background-color:#111714;padding:0;text-align:center;">
              <img src="https://greenmountaintable.com/images/logo/new-logo.jpg" alt="Green Mountain Tableworx" width="600" style="display:block;width:100%;max-width:600px;" />
            </td>
          </tr>
          <tr>
            <td style="padding:40px 30px;color:#1A3D21;">
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:bold;color:#009440;letter-spacing:0.12em;text-transform:uppercase;">${escape(promo.headline)}</p>
              <h1 style="margin:0 0 20px 0;font-size:28px;font-family:Georgia,serif;font-weight:normal;">Thank you, ${escape(data.name)}!</h1>
              <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;">${intro} A member of our team will reach out within 24 hours to help you find the right piece.</p>
              ${
                showroom
                  ? `<table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="background-color:#EFF5EC;border-radius:8px;padding:20px;">
                      <p style="margin:0 0 6px 0;font-size:11px;font-weight:bold;letter-spacing:0.12em;text-transform:uppercase;color:#6B7066;">Your showroom</p>
                      <p style="margin:0;font-size:15px;line-height:1.6;"><strong>${showroom.name}</strong><br>${showroom.address}, ${showroom.city}, ${showroom.state} ${showroom.zip}<br>${showroom.phone}${showroom.hours ? `<br>Hours: ${showroom.hours}` : ''}</p>
                    </td></tr></table>`
                  : ''
              }
              <p style="margin:0;font-size:13px;line-height:1.6;color:#6B7066;">Holiday pricing is available while the event runs and on select pieces only. Our team will confirm availability and final pricing with you directly.</p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#1A3D21;padding:32px 30px;color:#FFFFFF;font-size:12px;">
              <p style="margin:0 0 16px 0;font-weight:600;">Green Mountain Tableworx</p>
              <p style="margin:0 0 12px 0;line-height:1.5;">
                ${locations.map((l) => `<strong>${l.city}, ${l.state}:</strong> ${l.address}, ${l.city}, ${l.state} ${l.zip} | ${l.phone}`).join('<br>')}
              </p>
              <p style="margin:0;line-height:1.5;">In-home delivery available anywhere in New England.<br><a href="https://greenmountaintable.com" style="color:#C8DFC0;text-decoration:none;">greenmountaintable.com</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim()
}
