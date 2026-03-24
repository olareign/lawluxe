// components/gallery/GalleryGrid.tsx
'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Eye } from 'lucide-react'
import Image from 'next/image'
import type { GalleryImage } from '@/types'

// Dynamic import for Lightbox and its styles to prevent preloading warnings on other pages
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Lightbox = dynamic<any>(() => import('./LightboxWrapper'), { ssr: false })

interface Props {
  images: GalleryImage[]
}

export default function GalleryGrid({ images }: Props) {
  const [index, setIndex] = useState(-1)

  if (images.length === 0) {
    return (
      <div className="text-center py-24">
        <span className="text-5xl mb-4 block" aria-hidden="true">💅</span>
        <p className="font-display text-xl text-brand-navy mb-2">No gallery images yet</p>
        <p className="font-body text-sm text-gray-400">Check back soon to see our latest work.</p>
      </div>
    )
  }

  const slides = images.map((img) => ({
    src:     img.cloudinary_url,
    alt:     img.caption ?? 'Lawluxe Nails gallery image',
    title:   img.caption,
  }))

  return (
    <>
      <div className="columns-2 md:columns-3 gap-4 space-y-4">
        {images.map((img, i) => (
          <div
            key={img.id}
            className="relative group cursor-pointer overflow-hidden rounded-xl bg-gray-100 break-inside-avoid min-h-[200px]"
            onClick={() => setIndex(i)}
          >
            <Image
              src={img.cloudinary_url}
              alt={img.caption ?? 'Lawluxe Nails gallery image'}
              width={600}
              height={800}
              className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-brand-navy/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                <Eye className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <Lightbox
        {...({
          index,
          open: index >= 0,
          close: () => setIndex(-1),
          slides,
        } as any)} // eslint-disable-line @typescript-eslint/no-explicit-any
      />
    </>
  )
}
