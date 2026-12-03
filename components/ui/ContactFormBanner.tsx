'use client'

import { useId, useState } from 'react'

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[]
  }
}
import Image from 'next/image'
import { Container } from '@/components/layout/Container'
import { cn } from '@/lib/utils'
import { getAttribution } from '@/lib/attribution'

interface ContactFormBannerProps {
  headline: string
  subtitle?: string
}

export function ContactFormBanner({ headline, subtitle }: ContactFormBannerProps) {
  const fid = useId()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    project: '',
    hearAboutUs: '',
    website: '', // honeypot — must stay empty
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, attribution: getAttribution() }),
      })

      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.detail || body.error || 'Failed to submit form')
      }

      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({ event: 'contact_form_submitted' })
      setSubmitSuccess(true)
      setFormData({ name: '', email: '', phone: '', city: '', project: '', hearAboutUs: '', website: '' })
      setTimeout(() => setSubmitSuccess(false), 5000)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      {/* Background image */}
      <Image
        src="/images/start-build-bg.jpg"
        fill
        alt="Custom furniture building"
        className="object-cover absolute inset-0"
        priority
      />

      {/* Dark green overlay */}
      <div className="absolute inset-0 bg-[#0a1f14]/70" />

      {/* Content */}
      <Container className="relative z-10">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-display text-4xl md:text-5xl text-white leading-tight text-center mb-4">
            {headline}
          </h2>
          {subtitle && (
            <p className="font-body text-base md:text-lg text-white/90 text-center mb-12">
              {subtitle}
            </p>
          )}

          {submitSuccess ? (
            <div className="bg-gmt-green text-white rounded-sm px-6 py-8 text-center">
              <p className="font-body text-lg mb-2">Thank you for reaching out!</p>
              <p className="font-body text-sm text-white/90">
                We&apos;ll review your project details and contact you within 24 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label htmlFor={`${fid}-name`} className="sr-only">Your Name</label>
                <input
                  id={`${fid}-name`}
                  aria-required="true"
                  type="text"
                  name="name"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full font-body text-base bg-white px-4 py-3 rounded-sm placeholder:text-gmt-stone/60 focus:outline-none focus:ring-2 focus:ring-gmt-green"
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor={`${fid}-email`} className="sr-only">Email Address</label>
                <input
                  id={`${fid}-email`}
                  aria-required="true"
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full font-body text-base bg-white px-4 py-3 rounded-sm placeholder:text-gmt-stone/60 focus:outline-none focus:ring-2 focus:ring-gmt-green"
                />
              </div>

              {/* Phone */}
              <div>
                <label htmlFor={`${fid}-phone`} className="sr-only">Phone Number</label>
                <input
                  id={`${fid}-phone`}
                  aria-required="true"
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="w-full font-body text-base bg-white px-4 py-3 rounded-sm placeholder:text-gmt-stone/60 focus:outline-none focus:ring-2 focus:ring-gmt-green"
                />
              </div>

              {/* City */}
              <div>
                <label htmlFor={`${fid}-city`} className="sr-only">City</label>
                <input
                  id={`${fid}-city`}
                  aria-required="true"
                  type="text"
                  name="city"
                  placeholder="City"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="w-full font-body text-base bg-white px-4 py-3 rounded-sm placeholder:text-gmt-stone/60 focus:outline-none focus:ring-2 focus:ring-gmt-green"
                />
              </div>

              {/* How Did You Hear About Us */}
              <div>
                <label htmlFor={`${fid}-hearAboutUs`} className="sr-only">How Did You Hear About Us?</label>
                <select
                  id={`${fid}-hearAboutUs`}
                  name="hearAboutUs"
                  value={formData.hearAboutUs}
                  onChange={handleChange}
                  className="w-full font-body text-base bg-white px-4 py-3 rounded-sm text-gmt-forest focus:outline-none focus:ring-2 focus:ring-gmt-green"
                >
                  <option value="">How Did You Hear About Us?</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="google">Google</option>
                  <option value="tv">TV</option>
                  <option value="magazine">Magazine</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Project Details */}
              <div>
                <label htmlFor={`${fid}-project`} className="sr-only">Tell Us About Your Project</label>
                <textarea
                  id={`${fid}-project`}
                  aria-required="true"
                  name="project"
                  placeholder="Tell Us About Your Project"
                  value={formData.project}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full font-body text-base bg-white px-4 py-3 rounded-sm placeholder:text-gmt-stone/60 focus:outline-none focus:ring-2 focus:ring-gmt-green resize-none"
                />
              </div>

              {/* Error message */}
              {submitError && (
                <p className="font-body text-sm text-red-300">{submitError}</p>
              )}

              {/* Honeypot — hidden from humans, bots fill it */}
              <div className="absolute left-[-9999px] top-auto w-px h-px overflow-hidden" aria-hidden="true">
                <label htmlFor="cb-website">Website</label>
                <input
                  id="cb-website"
                  type="text"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={cn(
                  'w-full font-body text-base py-3 rounded-sm transition-colors duration-300',
                  isSubmitting
                    ? 'bg-gmt-stone text-white cursor-not-allowed'
                    : 'bg-gmt-green text-white hover:bg-gmt-forest'
                )}
              >
                {isSubmitting ? 'Sending...' : 'Submit'}
              </button>
            </form>
          )}
        </div>
      </Container>
    </section>
  )
}
