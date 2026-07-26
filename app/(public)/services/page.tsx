// app/(public)/services/page.tsx
import Link from 'next/link'
import Image from 'next/image'
import { getServices } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'
import { Clock, ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export const metadata: Metadata = {
  title: 'Our Services — Lawluxe Nails',
  description: 'Explore our full range of nail and beauty services. Manicure, pedicure, wig revamp, and wigging in Lagos, Nigeria.',
}

export default async function ServicesPage() {
  const services = await getServices()

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Page header */}
      <div className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            What We Offer
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4">
            Our Services
          </h1>
          <p className="font-body text-base text-gray-500 max-w-xl mx-auto">
            Luxury nail care and beauty treatments crafted with care, precision, and the finest products.
          </p>
        </div>
      </div>

      {/* Services grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-hover transition-all duration-150 hover:-translate-y-1 flex flex-col"
            >
              {/* Service image */}
              <div className="aspect-[16/7] overflow-hidden bg-gray-100 relative">
                {service.image_url ? (
                  <Image
                    src={service.image_url}
                    alt={service.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-brand-cream to-gray-100 flex items-center justify-center">
                    <span className="text-5xl" aria-hidden="true">💅</span>
                  </div>
                )}
              </div>

              {/* Service content */}
              <div className="p-6 flex flex-col flex-1">
                <h2 className="font-display text-2xl font-medium text-brand-navy mb-2">
                  {service.name}
                </h2>
                <p className="font-body text-sm text-gray-500 leading-relaxed mb-4 flex-1 whitespace-pre-line">
                  {service.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-4">
                    {service.duration && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="font-body text-xs text-gray-400">{service.duration}</span>
                      </div>
                    )}
                    {service.starting_price && (
                      <span className="font-display text-sm font-medium text-brand-gold">
                        From {formatPrice(service.starting_price)}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/booking?service=${service.name.toLowerCase().replace(/\s+/g, '_')}`}
                    className="inline-flex items-center gap-1 font-body text-sm font-medium text-brand-navy hover:text-brand-gold transition-colors duration-150"
                  >
                    Book Now <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <p className="font-body text-base text-gray-500 mb-6">
            Ready to treat yourself? Book an appointment today.
          </p>
          <Link
            href="/booking"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]"
          >
            Book an Appointment
          </Link>
        </div>
      </div>
    </div>
  )
}
