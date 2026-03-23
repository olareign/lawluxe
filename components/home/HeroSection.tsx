// components/home/HeroSection.tsx
import Link from 'next/link'
import Image from 'next/image'
import StarRating from '@/components/shared/StarRating'
import { formatPrice } from '@/lib/utils'
import { IMAGES } from '@/lib/images'
import type { Product } from '@/types'

interface HeroSectionProps {
  featuredProduct?: Product | null
}

export default function HeroSection({ featuredProduct }: HeroSectionProps) {
  return (
    <section className="pt-28 pb-16 bg-brand-cream" aria-label="Hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* LEFT — Text column */}
          <div className="pt-4 lg:pt-8 animate-fade-in-up">
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-brand-navy leading-[1.1] tracking-tight mb-5">
              Elevate Your Nails With Pure, Natural Elegance
            </h1>
            <p className="font-body text-sm lg:text-base text-gray-500 leading-relaxed mb-8 max-w-sm">
              At Lawluxe, nail care is more than polish — it&apos;s an experience. We blend natural products, expert techniques, and trend-driven artistry to give your nails a flawless, lasting glow.
            </p>

            {/* CTAs — compact, side by side */}
            <div className="flex items-center gap-3 flex-wrap mb-8">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]"
              >
                Book Appointment
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm rounded-md bg-transparent text-brand-navy font-body font-medium tracking-wide border border-gray-300 transition-all duration-150 hover:border-brand-navy active:scale-[0.98]"
              >
                Shop Now
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-2">
              <StarRating />
              <span className="font-body text-sm font-medium text-brand-navy">5.0</span>
            </div>
          </div>

          {/* RIGHT — Image column */}
          <div className="relative">
            {/* Main hero image — real nail photo */}
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-md">
              <Image
                src={IMAGES.hero}
                alt="Beautiful nail art — Lawluxe Nails"
                fill
                priority
                className="object-cover"
              />
            </div>

            {/* Featured product mini-card — floats below the photo */}
            {featuredProduct ? (
              <Link
                href={`/shop/${featuredProduct.slug}`}
                className="mt-4 bg-white rounded-xl border border-gray-200 shadow-sm flex items-center gap-3 p-3 max-w-full sm:max-w-[220px] hover:shadow-md transition-shadow duration-150 block"
              >
                <div className="relative w-14 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                  <Image
                    src={featuredProduct.images[0] || IMAGES.hero}
                    alt={featuredProduct.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm font-medium text-brand-navy truncate leading-tight">
                    {featuredProduct.name}
                  </p>
                  <div className="flex items-center gap-0.5 mt-1">
                    <StarRating size="w-3 h-3" />
                    <span className="font-body text-xs text-gray-400 ml-1">(5.0)</span>
                  </div>
                  <p className="font-body text-xs text-brand-gold mt-1 font-medium">
                    {formatPrice(featuredProduct.base_price)}
                  </p>
                  <p className="font-body text-xs text-brand-gold underline mt-0.5">See More</p>
                </div>
              </Link>
            ) : (
              /* Fallback mini card when no featured product in DB */
              <div className="mt-4 bg-white rounded-xl border border-gray-200 shadow-sm flex items-center gap-3 p-3 max-w-[220px]">
                <div className="relative w-14 h-16 rounded-lg overflow-hidden flex-shrink-0">
                  <Image
                    src={IMAGES.hero}
                    alt="Nail product"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm font-medium text-brand-navy">Luxe Nail Polish</p>
                  <div className="flex items-center gap-0.5 mt-1">
                    <StarRating size="w-3 h-3" />
                    <span className="font-body text-xs text-gray-400 ml-1">(5.0)</span>
                  </div>
                  <p className="font-body text-xs text-brand-gold mt-1 font-medium">₦12,000</p>
                  <Link href="/shop" className="font-body text-xs text-brand-gold underline mt-0.5 block">
                    See More
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
