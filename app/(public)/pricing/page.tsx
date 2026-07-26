// app/(public)/pricing/page.tsx
import Link from 'next/link'
import { getServicePrices } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'
import { Clock, ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export const metadata: Metadata = {
  title: 'Pricing — Lawluxe Nails',
  description: 'View our transparent pricing for all nail and beauty services. Manicure, pedicure, wig revamp, and more.',
}

export default async function PricingPage() {
  const prices = await getServicePrices()

  const categories = [...new Set(prices.map((p) => p.category))]

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Page header */}
      <div className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            Investment in Yourself
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4">
            Service Pricing
          </h1>
          <p className="font-body text-base text-gray-500 max-w-xl mx-auto">
            Transparent pricing for our luxury treatments. All services include our signature attention to detail.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="space-y-16">
          {categories.map((cat) => (
            <div key={cat}>
              <div className="flex items-center gap-4 mb-8">
                <h2 className="font-display text-2xl font-medium text-brand-navy">{cat}</h2>
                <div className="h-px bg-gray-200 flex-1" />
              </div>
              
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                <div className="divide-y divide-gray-100">
                  {prices
                    .filter((p) => p.category === cat)
                    .map((item) => (
                      <div key={item.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 transition-colors duration-150">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-display text-lg font-medium text-brand-navy">{item.name}</h3>
                            {item.duration && (
                              <span className="inline-flex items-center gap-1 font-body text-[10px] text-gray-400 uppercase tracking-wider">
                                <Clock className="w-3 h-3" />
                                {item.duration}
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="font-body text-sm text-gray-500 whitespace-pre-line">{item.description}</p>
                          )}
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-6">
                          <span className="font-display text-lg font-semibold text-brand-gold">
                            {formatPrice(item.price)}
                          </span>
                          <Link
                            href={`/booking?service=${cat.toLowerCase().replace(/\s+/g, '_')}`}
                            className="p-2 rounded-full border border-gray-200 text-brand-navy hover:border-brand-gold hover:text-brand-gold transition-all duration-150"
                            aria-label={`Book ${item.name}`}
                          >
                            <ChevronRight className="w-5 h-5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Note about custom work */}
        <div className="mt-16 text-center">
          <p className="font-body text-sm text-gray-500 mb-8 italic">
            * Prices are subject to change based on custom requirements and additional treatments.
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
