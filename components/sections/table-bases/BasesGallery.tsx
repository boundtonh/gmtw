'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { Container } from '@/components/layout/Container'
import { Lightbox } from '@/components/ui/Lightbox'
import basesData from '@/content/galleries/table-bases.json'
import { baseImages } from '@/lib/galleries'

type Category = 'standard' | 'elegant' | 'wood'

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'standard', label: 'Standard Black Iron' },
  { id: 'elegant',  label: 'Premium Iron' },
  { id: 'wood',     label: 'Handcrafted Wood' },
]

// Managed in Pages CMS → Galleries → content/galleries/table-bases.json
const STANDARD_BASES = baseImages(basesData.standard)

const ELEGANT_BASES = baseImages(basesData.elegant)

const WOOD_BASES = baseImages(basesData.wood)

const GALLERIES = { standard: STANDARD_BASES, elegant: ELEGANT_BASES, wood: WOOD_BASES }

const DESCRIPTIONS: Record<Category, string> = {
  standard: 'Durable powder-coated black iron bases included in your table price. Built to last and available in a range of classic profiles.',
  elegant:  'Premium iron bases with refined silhouettes and sophisticated design. Priced separately — inquire for availability.',
  wood:     'Fully custom handcrafted wood bases matched to your table\'s species and finish. Pricing determined by project — our team will reach out.',
}

export function BasesGallery() {
  const [active, setActive] = useState<Category>('standard')
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null)

  const items = GALLERIES[active]

  return (
    <section className="bg-gmt-offwhite py-24 md:py-32">
      <Container>

        {/* Category tabs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
          {CATEGORIES.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={cn(
                'font-body text-sm px-8 py-3 border transition-colors duration-200',
                active === id
                  ? 'bg-gmt-green text-white border-gmt-green'
                  : 'bg-white text-gmt-forest border-gmt-forest/30 hover:border-gmt-green hover:text-gmt-green'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Description */}
        <p className="font-body text-sm text-gmt-stone text-center max-w-2xl mx-auto mb-14">
          {DESCRIPTIONS[active]}
        </p>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {items.map((item) => (
            <button
              key={item.src}
              onClick={() => setLightbox({ src: item.src, alt: item.alt })}
              className="group relative overflow-hidden rounded-sm bg-white ring-1 ring-gmt-stone/15 hover:ring-gmt-green transition-all duration-200 flex flex-col"
            >
              <div className="relative w-full aspect-square overflow-hidden">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
              </div>
              <div className="px-3 py-2 text-center">
                <p className="font-body text-xs text-gmt-forest">{item.label}</p>
              </div>
            </button>
          ))}
        </div>

      </Container>

      {/* Lightbox */}
      {lightbox && (
        <Lightbox
          src={lightbox.src}
          alt={lightbox.alt}
          isOpen={true}
          onClose={() => setLightbox(null)}
        />
      )}
    </section>
  )
}
