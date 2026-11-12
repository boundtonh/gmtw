import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Container } from '@/components/layout/Container'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { buildMetadata } from '@/lib/seo'
import { holidayPromotion, isPromotionActive } from '@/lib/promotions'
import { HolidaySavingsForm } from './HolidaySavingsForm'

// Re-check the promo end date hourly so the page flips to "offer ended" on time
export const revalidate = 3600

export const metadata: Metadata = {
  ...buildMetadata({
    title: 'Holiday Savings Event | Green Mountain Tableworx',
    description:
      'Up to 25% off in-stock live edge, river & ocean tables and 10% off custom orders. Redeem at our Concord NH or Smithfield RI showroom.',
    path: '/holiday-savings',
  }),
  robots: { index: false, follow: true },
}

export default function HolidaySavingsPage() {
  const promo = holidayPromotion
  const active = isPromotionActive(promo)

  return (
    <div className="min-h-screen bg-gmt-cream py-10 md:py-16">
      <Container>
        <div className="mx-auto max-w-2xl">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 font-body text-sm text-gmt-stone transition-colors duration-200 hover:text-gmt-green"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to home
          </Link>

          <div className="mt-8 text-center">
            <div className="mx-auto mb-8 w-fit rounded-xl bg-gmt-charcoal px-6 py-4">
              <Image
                src="/images/logo/Untitled.png"
                alt="Green Mountain Tableworx logo"
                width={140}
                height={81}
              />
            </div>
            <SectionLabel className="font-semibold">{promo.label}</SectionLabel>
            <h1 className="font-display text-5xl uppercase leading-[0.95] text-gmt-charcoal md:text-6xl">
              {promo.headline}
            </h1>
            {active && (
              <p className="mx-auto mt-5 max-w-md font-body text-lg text-gmt-stone">
                Choose how you&apos;d like to redeem your savings.
              </p>
            )}
          </div>

          <div className="mt-10">
            {active ? (
              <HolidaySavingsForm promo={promo} />
            ) : (
              <div className="text-center">
                <p className="font-body text-lg text-gmt-charcoal">This offer has ended.</p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link href="/estimate" className="flex min-h-[52px] items-center justify-center rounded-lg bg-gmt-green px-6 font-body font-semibold text-white transition-colors duration-300 hover:bg-gmt-forest">
                    Get a Custom Estimate
                  </Link>
                  <Link href="/locations" className="flex min-h-[52px] items-center justify-center rounded-lg border-2 border-gmt-charcoal px-6 font-body font-semibold text-gmt-charcoal transition-colors duration-300 hover:bg-gmt-charcoal hover:text-white">
                    Visit a Showroom
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}
