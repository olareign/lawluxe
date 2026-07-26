// app/(public)/page.tsx
import {
  getFeaturedProducts,
  getGalleryImages,
  getSpecialists,
  getTestimonials,
  getServices,
  getServicePrices,
} from '@/lib/supabase'
import HeroSection         from '@/components/home/HeroSection'
import FeaturesStrip       from '@/components/home/FeaturesStrip'
import AboutSection        from '@/components/home/AboutSection'
import ServicesSection     from '@/components/home/ServicesSection'
import PricingTable        from '@/components/home/PricingTable'
import FeaturedProducts    from '@/components/home/FeaturedProducts'
import GalleryTeaser       from '@/components/home/GalleryTeaser'
import SpecialistsSection  from '@/components/home/SpecialistsSection'
import TestimonialsSection from '@/components/home/TestimonialsSection'
import type { Metadata } from 'next'

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export const metadata: Metadata = {
  title:       'Lawluxe Nails — Luxury Custom Nails',
  description: 'Premium nail care and custom nail designs in Nigeria. Book an appointment or shop press-on nails.',
}

export default async function HomePage() {
  const [featuredProducts, galleryImages, specialists, testimonials, services, servicePrices] =
    await Promise.allSettled([
      getFeaturedProducts(),
      getGalleryImages(4),
      getSpecialists(),
      getTestimonials(),
      getServices(),
      getServicePrices(),
    ])

  return (
    <>
      <HeroSection
        featuredProduct={
          featuredProducts.status === 'fulfilled' && featuredProducts.value.length > 0
            ? featuredProducts.value[0]
            : null
        }
      />
      <FeaturesStrip />
      <AboutSection />
      <ServicesSection
        services={services.status === 'fulfilled' ? services.value : []}
      />
      <PricingTable
        prices={servicePrices.status === 'fulfilled' ? servicePrices.value : []}
      />
      <FeaturedProducts
        products={featuredProducts.status === 'fulfilled' ? featuredProducts.value : []}
      />
      <GalleryTeaser
        images={galleryImages.status === 'fulfilled' ? galleryImages.value : []}
      />
      <SpecialistsSection
        specialists={specialists.status === 'fulfilled' ? specialists.value : []}
      />
      <TestimonialsSection
        testimonials={testimonials.status === 'fulfilled' ? testimonials.value : []}
      />
    </>
  )
}
