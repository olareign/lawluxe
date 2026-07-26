// app/(public)/gallery/page.tsx
import { getGalleryImages } from '@/lib/supabase'
import GalleryGrid from '@/components/gallery/GalleryGrid'
import Link from 'next/link'
import type { Metadata } from 'next'

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export const metadata: Metadata = {
  title:       'Gallery — Lawluxe Nails',
  description: 'A visual showcase of our premium nail art, manicures, and custom press-on designs.',
}

export default async function GalleryPage() {
  const images = await getGalleryImages()

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Page header */}
      <div className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            Our Work
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4">
            The Gallery
          </h1>
          <p className="font-body text-base text-gray-500 max-w-xl mx-auto">
            A visual showcase of our premium nail art, manicures, and custom press-on designs.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <GalleryGrid images={images} />

        {/* Bottom CTA */}
        <div className="mt-20 bg-brand-navy rounded-2xl p-12 text-center overflow-hidden relative">
          {/* Subtle decorative element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-gold/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />

          <div className="relative z-10">
            <h2 className="font-display text-3xl md:text-4xl font-medium text-brand-cream mb-4">
              Love what you see?
            </h2>
            <p className="font-body text-base text-brand-cream/60 mb-8 max-w-lg mx-auto">
              Get the same premium results. Book your session or shop our custom sets today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-brand-gold text-brand-navy font-body font-medium tracking-wide transition-all duration-150 hover:bg-brand-gold-dark active:scale-[0.98] min-w-[200px]"
              >
                Book Now
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-transparent text-brand-cream font-body font-medium tracking-wide border border-white/20 transition-all duration-150 hover:bg-white/10 active:scale-[0.98] min-w-[200px]"
              >
                Shop Products
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
