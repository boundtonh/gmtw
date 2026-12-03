'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { isPromotionActive } from '@/lib/promotions'
import type { Promotion } from '@/lib/types'

interface PromoBarProps {
  promo: Promotion
  /** Current route — the card re-opens on desktop whenever this changes */
  pathname: string
}

const EASE = [0.25, 0.46, 0.45, 0.94] as const

export function trackPromo(event: string, promoId: string, extra: Record<string, unknown> = {}) {
  try {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event, promo_id: promoId, ...extra })
  } catch {
    // analytics must never break the UI
  }
}

const DESKTOP_QUERY = '(min-width: 768px)'
const AUTO_OPEN_DELAY_MS = 600

export function PromoBar({ promo, pathname }: PromoBarProps) {
  const shouldReduce = useReducedMotion()
  const [visible, setVisible] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const duration = shouldReduce ? 0 : 0.45

  // Decide visibility on the client only (date check)
  useEffect(() => {
    if (!isPromotionActive(promo)) return
    setVisible(true)
    trackPromo('promo_bar_view', promo.id)
  }, [promo])

  // Desktop: auto-open the full card on every page, even if it was closed on a previous page.
  // Mobile: stay collapsed as the bar until tapped.
  useEffect(() => {
    if (!visible) return
    setExpanded(false)
    let isDesktop = false
    try {
      isDesktop = window.matchMedia(DESKTOP_QUERY).matches
    } catch {
      // matchMedia unavailable — treat as mobile
    }
    if (!isDesktop) return
    const timer = window.setTimeout(() => {
      setExpanded(true)
      trackPromo('promo_expand', promo.id, { trigger: 'auto' })
    }, AUTO_OPEN_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [visible, pathname, promo.id])

  const expand = () => {
    setExpanded(true)
    trackPromo('promo_expand', promo.id, { trigger: 'click' })
  }

  // Closing the card always returns to the bar — it never fully disappears
  const collapse = useCallback(() => {
    setExpanded(false)
    trackPromo('promo_collapse', promo.id)
  }, [promo.id])

  useEffect(() => {
    if (!expanded) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') collapse()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [expanded, collapse])

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 80 || info.velocity.y > 500) collapse()
  }

  if (!visible) return null

  return (
    <aside aria-label={promo.headline}>
      {/* Spacer so the fixed bar never covers the bottom of the footer */}
      <div className="h-14" aria-hidden="true" />

      <AnimatePresence initial>
        {!expanded && (
          <motion.div
            key="promo-bar"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration, ease: EASE }}
            className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-stretch border-t border-gmt-charcoal/10 bg-white text-gmt-charcoal shadow-[0_-4px_24px_rgba(17,23,20,0.12)]"
          >
            <button
              type="button"
              onClick={expand}
              aria-expanded={false}
              aria-controls="promo-card"
              className="flex min-w-0 flex-1 items-center justify-center gap-3 px-4 text-left transition-colors duration-200 hover:bg-gmt-cream"
            >
              <span className="hidden shrink-0 rounded-full bg-gmt-green px-3 py-1 font-body text-[11px] font-semibold uppercase tracking-[0.12em] text-white sm:inline">
                {promo.headline}
              </span>
              <span className="truncate font-body text-sm">
                <span className="font-semibold sm:hidden">{promo.headline}: </span>
                {promo.barText}
              </span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-gmt-green">
                <path d="m18 15-6-6-6 6" />
              </svg>
            </button>
          </motion.div>
        )}

        {expanded && (
          <motion.div
            key="promo-card"
            id="promo-card"
            role="dialog"
            aria-modal="false"
            aria-labelledby="promo-card-title"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration, ease: EASE }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={handleDragEnd}
            className="fixed inset-x-0 bottom-0 z-40 rounded-t-3xl bg-gmt-cream px-6 pb-8 pt-3 shadow-[0_-8px_40px_rgba(17,23,20,0.25)] md:inset-x-auto md:bottom-6 md:right-6 md:w-[340px] md:rounded-2xl md:px-5 md:pb-5 md:pt-5"
          >
            <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gmt-stone/30 md:hidden" aria-hidden="true" />

            <div className="flex items-start justify-between gap-4">
              <div>
                <SectionLabel className="mb-2 font-semibold">{promo.label}</SectionLabel>
                <h2 id="promo-card-title" className="font-display text-4xl uppercase leading-[0.95] text-gmt-charcoal md:text-3xl">
                  {promo.headline}
                </h2>
              </div>
              <button
                type="button"
                onClick={collapse}
                aria-label="Minimize holiday savings"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gmt-charcoal/5 md:h-9 md:w-9 text-gmt-charcoal transition-colors duration-200 hover:bg-gmt-charcoal/10"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <dl className="mt-6 grid grid-cols-2 divide-x divide-gmt-charcoal/15 border-y border-gmt-charcoal/15 py-4 md:mt-4 md:py-3">
              {promo.offers.map((offer) => (
                <div key={offer.label} className="flex flex-col-reverse px-4 first:pl-0 last:pr-0">
                  <dt className="mt-1 font-body text-xs font-semibold uppercase tracking-[0.12em] text-gmt-stone md:text-[11px]">
                    {offer.label}
                  </dt>
                  <dd className="font-display text-2xl text-gmt-charcoal md:text-xl">{offer.value}</dd>
                </div>
              ))}
            </dl>

            <Link
              href={promo.redeemHref}
              onClick={() => trackPromo('promo_redeem_click', promo.id)}
              className="mt-6 flex min-h-[52px] items-center justify-center rounded-lg bg-gmt-green px-6 font-body text-lg font-semibold md:mt-4 md:min-h-[44px] md:text-base text-white transition-colors duration-300 hover:bg-gmt-forest"
            >
              {promo.redeemLabel}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  )
}
