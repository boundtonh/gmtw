'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { trackPromo } from '@/components/ui/PromoBar'
import { locations } from '@/lib/locations'
import { cn } from '@/lib/utils'
import { getAttribution } from '@/lib/attribution'
import { INVENTORY_FURNITURE_TYPES } from '@/lib/promotions'
import type { Promotion, PromotionChoiceValue } from '@/lib/types'

interface HolidaySavingsFormProps {
  promo: Promotion
}

interface PromoLeadFormData {
  name: string
  email: string
  phone: string
  showroom: string
  furnitureType: string
  comments: string
  website: string // honeypot — must stay empty
}

const inputClass =
  'w-full rounded-sm border bg-white px-4 py-3 font-body text-base text-gmt-charcoal placeholder:text-gmt-stone/60 transition-colors focus:outline-none focus:ring-2 focus:ring-gmt-green'
const labelClass = 'mb-2 block font-body text-xs uppercase tracking-[0.12em] text-gmt-stone'

export function HolidaySavingsForm({ promo }: HolidaySavingsFormProps) {
  const router = useRouter()
  const [choice, setChoice] = useState<Exclude<PromotionChoiceValue, 'custom'> | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PromoLeadFormData>({
    defaultValues: { name: '', email: '', phone: '', showroom: '', furnitureType: '', comments: '', website: '' },
  })

  const handleChoice = (value: PromotionChoiceValue) => {
    trackPromo('promo_choice', promo.id, { offer: value })
    if (value === 'custom') {
      router.push(`/estimate?promo=${encodeURIComponent(promo.id)}`)
      return
    }
    setChoice(value)
  }

  const onSubmit = async (data: PromoLeadFormData) => {
    setSubmitError(null)
    try {
      const response = await fetch('/api/promo-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, promoId: promo.id, offer: choice, attribution: getAttribution() }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.error || 'Failed to submit')
      }
      trackPromo('promo_lead_submitted', promo.id, { offer: choice })
      setSubmitSuccess(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Something went wrong. Please try again or call us directly.'
      )
    }
  }

  if (submitSuccess) {
    return (
      <div className="py-8 text-center" role="status">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gmt-green">
          <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </div>
        <h2 className="mb-3 font-display text-3xl text-gmt-charcoal">Your savings are reserved</h2>
        <p className="mx-auto max-w-md font-body text-gmt-stone">
          Thanks! Check your email for a confirmation. A member of our team will reach out within 24 hours.
        </p>
      </div>
    )
  }

  // Step 1 — choose an offer
  if (!choice) {
    return (
      <div role="group" aria-label="Choose your holiday offer" className="flex flex-col gap-4">
        {promo.choices.map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => handleChoice(c.value)}
            className="group flex min-h-[88px] items-center justify-between gap-4 rounded-2xl border-2 border-gmt-charcoal/15 bg-white px-6 py-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-gmt-green"
          >
            <span>
              <span className="block font-display text-2xl text-gmt-charcoal md:text-3xl">{c.title}</span>
              <span className="mt-1 block font-body text-sm text-gmt-stone">{c.subtitle}</span>
            </span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-gmt-green transition-transform duration-300 group-hover:translate-x-1">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        ))}
      </div>
    )
  }

  // Step 2 — lead form (inventory / not sure)
  const selected = promo.choices.find((c) => c.value === choice)

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4 rounded-2xl border-2 border-gmt-green bg-white px-6 py-4">
        <div>
          <p className="font-body text-xs uppercase tracking-[0.12em] text-gmt-stone">Your offer</p>
          <p className="font-display text-2xl text-gmt-charcoal">{selected?.title}</p>
        </div>
        <button
          type="button"
          onClick={() => setChoice(null)}
          className="min-h-[44px] shrink-0 font-body text-sm text-gmt-green underline underline-offset-4 hover:text-gmt-forest"
        >
          Change selection
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div>
          <label htmlFor="pl-name" className={labelClass}>
            Full Name <span className="text-gmt-green">*</span>
          </label>
          <input
            id="pl-name"
            type="text"
            autoComplete="name"
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'pl-name-error' : undefined}
            placeholder="Jane Smith"
            {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' } })}
            className={cn(inputClass, errors.name ? 'border-red-500' : 'border-gmt-stone/30')}
          />
          {errors.name && <p id="pl-name-error" className="mt-1 font-body text-xs text-red-700" role="alert">{errors.name.message}</p>}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="pl-email" className={labelClass}>
              Email <span className="text-gmt-green">*</span>
            </label>
            <input
              id="pl-email"
              type="email"
              autoComplete="email"
              aria-required="true"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'pl-email-error' : undefined}
              placeholder="jane@example.com"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
              })}
              className={cn(inputClass, errors.email ? 'border-red-500' : 'border-gmt-stone/30')}
            />
            {errors.email && <p id="pl-email-error" className="mt-1 font-body text-xs text-red-700" role="alert">{errors.email.message}</p>}
          </div>
          <div>
            <label htmlFor="pl-phone" className={labelClass}>
              Phone <span className="text-gmt-green">*</span>
            </label>
            <input
              id="pl-phone"
              type="tel"
              autoComplete="tel"
              aria-required="true"
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? 'pl-phone-error' : undefined}
              placeholder="(603) 555-0100"
              {...register('phone', {
                required: 'Phone is required',
                pattern: { value: /^[\d\s\(\)\-\+\.]{7,}$/, message: 'Enter a valid phone number' },
              })}
              className={cn(inputClass, errors.phone ? 'border-red-500' : 'border-gmt-stone/30')}
            />
            {errors.phone && <p id="pl-phone-error" className="mt-1 font-body text-xs text-red-700" role="alert">{errors.phone.message}</p>}
          </div>
        </div>

        <fieldset role="radiogroup" aria-required="true" aria-describedby={errors.showroom ? 'pl-showroom-error' : undefined}>
          <legend className={labelClass}>
            Preferred Showroom <span className="text-gmt-green">*</span>
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {locations.map((loc) => (
              <label
                key={loc.slug}
                className="flex min-h-[56px] cursor-pointer items-center gap-3 rounded-sm border border-gmt-stone/30 bg-white px-4 transition-colors has-[:checked]:border-gmt-green has-[:checked]:bg-gmt-mist has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gmt-green"
              >
                <input
                  type="radio"
                  value={loc.slug}
                  {...register('showroom', { required: 'Choose a showroom' })}
                  className="h-4 w-4 accent-gmt-green"
                />
                <span className="font-body text-sm text-gmt-charcoal">
                  {loc.city}, {loc.state}
                </span>
              </label>
            ))}
          </div>
          {errors.showroom && <p id="pl-showroom-error" className="mt-1 font-body text-xs text-red-700" role="alert">{errors.showroom.message}</p>}
        </fieldset>

        {choice === 'inventory' && (
          <fieldset role="radiogroup">
            <legend className={labelClass}>What Kind of Live Edge Furniture Are You Looking For?</legend>
            <div className="flex flex-wrap gap-3">
              {INVENTORY_FURNITURE_TYPES.map((type) => (
                <label
                  key={type.value}
                  className="flex min-h-[44px] cursor-pointer items-center rounded-full border border-gmt-stone/30 bg-white px-5 font-body text-sm text-gmt-charcoal transition-colors has-[:checked]:border-gmt-green has-[:checked]:bg-gmt-green has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gmt-green has-[:focus-visible]:ring-offset-2"
                >
                  <input type="radio" value={type.value} {...register('furnitureType')} className="sr-only" />
                  {type.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div>
          <label htmlFor="pl-comments" className={labelClass}>
            {choice === 'inventory' ? 'Furniture Details' : 'Comments'}
          </label>
          <textarea
            id="pl-comments"
            rows={4}
            placeholder={
              choice === 'inventory'
                ? 'Tell us more about your project — size, number of seats, wood species, style, or a piece you saw in the showroom.'
                : 'Tell us a little about what you’re looking for.'
            }
            {...register('comments')}
            className={cn(inputClass, 'resize-none border-gmt-stone/30')}
          />
        </div>

        {/* Honeypot — hidden from humans, bots fill it */}
        <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="pl-website">Website</label>
          <input id="pl-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </div>

        {submitError && (
          <p className="font-body text-sm text-red-700" role="alert">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            'flex min-h-[56px] w-full items-center justify-center rounded-lg font-body text-lg font-semibold text-white transition-colors duration-300',
            isSubmitting ? 'cursor-not-allowed bg-gmt-stone' : 'bg-gmt-green hover:bg-gmt-forest'
          )}
        >
          {isSubmitting ? 'Sending…' : submitError ? 'Try Again' : 'Redeem My Savings'}
        </button>

        <p className="text-center font-body text-xs text-gmt-stone">
          No obligation. We&apos;ll reach out within 24 hours.
        </p>
      </form>
    </div>
  )
}
