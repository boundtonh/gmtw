'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface ShareButtonProps {
  title: string
  text?: string
  className?: string
}

/**
 * Opens the native share sheet on phones (iMessage, email, Facebook…).
 * Falls back to copying the link on desktop browsers without Web Share.
 */
export function ShareButton({ title, text, className }: ShareButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')

  const handleShare = async () => {
    const url = window.location.href
    try {
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({ event: 'project_share_click', project_title: title })
    } catch {
      // analytics must never block sharing
    }

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url })
        return
      } catch (err) {
        // User closed the share sheet — not an error
        if (err instanceof DOMException && err.name === 'AbortError') return
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setStatus('copied')
    } catch {
      setStatus('error')
    }
    window.setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <div className={cn('flex flex-col items-start gap-2', className)}>
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex min-h-[52px] items-center gap-3 rounded-full bg-gmt-green px-7 font-body text-base font-semibold text-white shadow-sm transition-colors duration-300 hover:bg-gmt-forest"
      >
        {status === 'copied' ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12" />
            <path d="m7 8 5-5 5 5" />
            <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
          </svg>
        )}
        {status === 'copied' ? 'Link copied' : 'Share this video'}
      </button>
      <p role="status" aria-live="polite" className="min-h-[1.25rem] font-body text-sm text-gmt-stone">
        {status === 'copied' && 'Link copied — paste it into a text or email.'}
        {status === 'error' && 'Couldn’t copy automatically. Copy the link from your address bar.'}
      </p>
    </div>
  )
}
