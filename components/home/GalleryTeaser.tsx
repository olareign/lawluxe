// components/home/GalleryTeaser.tsx
import Link from 'next/link'
import Image from 'next/image'
import { IMAGES } from '@/lib/images'
import type { GalleryImage } from '@/types'

export default function GalleryTeaser({ images }: { images: GalleryImage[] }) {
  // Use first DB image if available, otherwise use the fallback
  const displayImage = images[0]?.cloudinary_url ?? IMAGES.galleryTeaser

  return (
    <section className="py-16 lg:py-20 bg-brand-cream" aria-label="Nail Gallery">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* LEFT — Text (matches reference layout) */}
          <div>
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
              Nail Gallery
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-medium text-brand-navy mb-4">
              Explore Our Luxe Nail Gallery
            </h2>
            <p className="font-body text-base text-gray-500 leading-relaxed mb-8 max-w-md">
              Browse our gallery of polished looks and artistic nail designs — your next Lawluxe style starts here.
            </p>
            <Link
              href="/gallery"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]"
            >
              View Gallery
            </Link>
          </div>

          {/* RIGHT — Single large photo (matches reference layout) */}
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-md">
            <Image
              src={displayImage}
              alt="Lawluxe nail art gallery"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
