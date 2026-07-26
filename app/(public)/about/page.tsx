// app/(public)/about/page.tsx
import Link from 'next/link'
import CollageImageBlock from '@/components/shared/CollageImageBlock'
import { IMAGES } from '@/lib/images'
import { getSpecialists } from '@/lib/supabase'
import SpecialistCard from '@/components/shared/SpecialistCard'
import { Sparkles, Heart, ShieldCheck } from 'lucide-react'
import type { Metadata } from 'next'

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export const metadata: Metadata = {
  title:       'About Us — Lawluxe Nails',
  description: 'Learn about Lawluxe Nails, our mission, our expert team, and why we are Nigeria\'s premier luxury nail studio.',
}

const VALUES = [
  {
    icon:        Sparkles,
    title:       'Premium Products',
    description: 'We use only the finest international and local products to ensure long-lasting, healthy, and beautiful results.',
  },
  {
    icon:        Heart,
    title:       'Expert Artistry',
    description: 'Our specialists are highly trained in the latest techniques and trends, delivering precision in every stroke.',
  },
  {
    icon:        ShieldCheck,
    title:       'Your Satisfaction',
    description: 'We prioritise your comfort and happiness, providing a tailored experience that meets your unique style.',
  },
]

const SERVICES_SUMMARY = [
  { name: 'Manicure',   icon: '💅' },
  { name: 'Pedicure',   icon: '🦶' },
  { name: 'Wig Revamp', icon: '💇‍♀️' },
  { name: 'Wigging',    icon: '👑' },
]

export default async function AboutPage() {
  const specialists = await getSpecialists()

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Page header */}
      <div className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            The Brand
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4">
            Our Story
          </h1>
          <p className="font-body text-base text-gray-500 max-w-xl mx-auto">
            Redefining luxury nail care and beauty artistry in Nigeria since our inception.
          </p>
        </div>
      </div>

      {/* Brand Story Section */}
      <section className="py-20 lg:py-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Left — Collage */}
            <div className="relative order-2 lg:order-1">
              <CollageImageBlock
                backSrc={IMAGES.aboutBack}
                frontSrc={IMAGES.aboutFront}
              />
            </div>

            {/* Right — Copy */}
            <div className="order-1 lg:order-2">
              <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-4">
                Luxury Defined
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-medium text-brand-navy mb-6">
                Where Artistry Meets Elegance
              </h2>
              <div className="space-y-6">
                <p className="font-body text-base text-gray-500 leading-relaxed">
                  Lawluxe Nails was born from a passion for perfection and a desire to provide Nigerian women with a truly world-class beauty experience. We believe that your nails are an extension of your personality—a canvas for self-expression and a mark of sophistication.
                </p>
                <p className="font-body text-base text-gray-500 leading-relaxed">
                  Our studio combines the latest international trends with local expertise, creating a unique space where every client is treated like royalty. From our signature manicures to our bespoke press-on sets, we never compromise on quality or artistry.
                </p>
              </div>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/booking"
                  className="inline-flex items-center justify-center px-8 py-4 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]"
                >
                  Book a Session
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center px-8 py-4 rounded-md bg-transparent text-brand-navy font-body text-sm font-medium tracking-wide border border-brand-gold transition-all duration-150 hover:bg-brand-gold hover:text-brand-navy active:scale-[0.98]"
                >
                  Shop Products
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Summary */}
      <section className="py-20 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl font-medium text-brand-navy">What We Do</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES_SUMMARY.map((svc) => (
              <div key={svc.name} className="p-8 rounded-2xl bg-brand-cream text-center transition-all duration-150 hover:shadow-md hover:-translate-y-1">
                <span className="text-4xl mb-4 block" aria-hidden="true">{svc.icon}</span>
                <h3 className="font-display text-lg font-medium text-brand-navy">{svc.name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specialists Section */}
      {specialists.length > 0 && (
        <section className="py-20 lg:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
                The Experts
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-medium text-brand-navy">
                Our Specialists
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {specialists.map((s) => (
                <SpecialistCard key={s.id} specialist={s} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Values Section */}
      <section className="py-20 lg:py-32 bg-brand-navy text-brand-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
              Our Commitment
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-medium text-brand-cream">
              Why Choose Lawluxe
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {VALUES.map((v) => {
              const Icon = v.icon
              return (
                <div key={v.title} className="text-center group">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6 transition-colors duration-300 group-hover:bg-brand-gold/20">
                    <Icon className="w-8 h-8 text-brand-gold" />
                  </div>
                  <h3 className="font-display text-xl font-medium mb-4">{v.title}</h3>
                  <p className="font-body text-sm text-brand-cream/60 leading-relaxed">
                    {v.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 lg:py-32 text-center bg-white">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="font-display text-3xl md:text-4xl font-medium text-brand-navy mb-6">
            Ready for the Lawluxe Experience?
          </h2>
          <p className="font-body text-base text-gray-500 mb-10">
            Book your next appointment online or browse our collection of premium press-on nails.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/booking"
              className="inline-flex items-center justify-center px-10 py-4 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] w-full sm:w-auto"
            >
              Book Now
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center px-10 py-4 rounded-md bg-brand-gold text-brand-navy font-body text-sm font-medium tracking-wide transition-all duration-150 hover:bg-brand-gold-dark active:scale-[0.98] w-full sm:w-auto"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
