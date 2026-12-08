'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ProjectTileProps {
  slug: string
  title: string
  dateLabel: string
  dateIso: string
  thumbnail: string
  video: string
  headingLevel: 'h2' | 'h3'
  priority?: boolean
}

export function ProjectTile({
  slug,
  title,
  dateLabel,
  dateIso,
  thumbnail,
  video,
  headingLevel: Heading,
  priority = false,
}: ProjectTileProps) {
  const shouldReduce = useReducedMotion()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [previewing, setPreviewing] = useState(false)

  // Muted preview on desktop mouse hover only — never downloads video on touch devices
  const canPreview = () => {
    if (shouldReduce) return false
    try {
      return window.matchMedia('(hover: hover) and (pointer: fine)').matches
    } catch {
      return false
    }
  }

  const startPreview = () => {
    if (!canPreview() || !videoRef.current) return
    videoRef.current.currentTime = 0
    videoRef.current.play().then(() => setPreviewing(true)).catch(() => setPreviewing(false))
  }

  const stopPreview = () => {
    setPreviewing(false)
    videoRef.current?.pause()
  }

  return (
    <Link
      href={`/projects/${slug}`}
      onMouseEnter={startPreview}
      onMouseLeave={stopPreview}
      className="group relative block aspect-[3/4] overflow-hidden bg-gmt-charcoal"
    >
      <Image
        src={thumbnail}
        alt=""
        fill
        priority={priority}
        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />

      <video
        ref={videoRef}
        src={video}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        className={cn(
          'absolute inset-0 h-full w-full object-cover transition-opacity duration-300',
          previewing ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Reel icon */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
        aria-hidden="true"
        className="absolute right-3 top-3 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]"
      >
        <rect x="3" y="3" width="18" height="18" rx="4" />
        <path d="M3 8h18M8.5 3l2.5 5M14 3l2.5 5" />
        <path d="m10 11.5 4.5 2.5-4.5 2.5z" fill="currentColor" />
      </svg>

      {/* Title + date */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-gmt-charcoal/90 via-gmt-charcoal/50 to-transparent px-3 pb-3 pt-12 md:px-4 md:pb-4">
        <Heading className="font-body text-sm font-semibold leading-snug text-white md:text-base">{title}</Heading>
        <time dateTime={dateIso} className="mt-1 block font-body text-xs text-white/80">
          {dateLabel}
        </time>
      </div>
    </Link>
  )
}
