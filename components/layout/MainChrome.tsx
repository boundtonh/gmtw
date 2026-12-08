'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { recordTouch } from '@/lib/attribution'
import { TopBanner } from '@/components/layout/TopBanner'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { PromoBar } from '@/components/ui/PromoBar'
import { holidayPromotion } from '@/lib/promotions'

// Routes rendered without the site header/footer
const CHROMELESS_PREFIXES = ['/ads', '/holiday-savings']
// Routes where the promo bar should not appear
const NO_PROMO_PREFIXES = [...CHROMELESS_PREFIXES, '/estimate', '/projects']
// Routes where the mobile "Text us" banner should not appear
const NO_TOP_BANNER_PREFIXES = ['/estimate']

const matches = (pathname: string, prefixes: string[]) =>
  prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))

export function MainChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // Record first/last touch once per full page load (landing page)
  useEffect(() => {
    recordTouch()
  }, [])

  const showChrome = !matches(pathname, CHROMELESS_PREFIXES)
  const showPromo = !matches(pathname, NO_PROMO_PREFIXES)
  const showTopBanner = showChrome && !matches(pathname, NO_TOP_BANNER_PREFIXES)

  return (
    <>
      {showChrome && <ScrollToTop />}
      {showTopBanner && <TopBanner />}
      {showChrome && <Header hasTopBanner={showTopBanner} />}
      <main id="main-content">{children}</main>
      {showChrome && <Footer />}
      {showPromo && <PromoBar promo={holidayPromotion} pathname={pathname} />}
    </>
  )
}
