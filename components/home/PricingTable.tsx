// components/home/PricingTable.tsx
import { formatPrice } from '@/lib/utils'
import { IMAGES } from '@/lib/images'
import Image from 'next/image'
import type { ServicePrice } from '@/types'

// Fallback content shown until prices are added via the admin dashboard.
const fallbackPricing = [
  {
    category:  'Manicure',
    items: [
      { name: 'Classic Manicure',    price: 8000  },
      { name: 'Organic Manicure',    price: 10000 },
      { name: 'Gel Polish Manicure', price: 12000 },
      { name: 'Lux Spa Manicure',    price: 15000 },
      { name: 'French Manicure',     price: 11000 },
    ],
  },
  {
    category:  'Pedicure',
    items: [
      { name: 'Classic Pedicure',          price: 10000 },
      { name: 'Organic Pedicure',          price: 12000 },
      { name: 'Gel Polish Pedicure',       price: 14000 },
      { name: 'Lux Spa Pedicure',          price: 18000 },
      { name: 'Deluxe Hot Stone Pedicure', price: 20000 },
    ],
  },
]

const categoryThumbs: Record<string, string> = {
  manicure: IMAGES.manicureThumb,
  pedicure: IMAGES.pedicureThumb,
}

export default function PricingTable({ prices = [] }: { prices?: ServicePrice[] }) {
  // Group live prices by category, capped at 2 columns / 5 rows to keep the teaser compact.
  const grouped =
    prices.length > 0
      ? [...new Set(prices.map((p) => p.category))].slice(0, 2).map((category) => ({
          category,
          items: prices
            .filter((p) => p.category === category)
            .slice(0, 5)
            .map((p) => ({ name: p.name, price: p.price })),
        }))
      : fallbackPricing

  return (
    <section className="py-16 lg:py-20 bg-brand-cream" aria-label="Price Guide">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">
          Pricing Plan
        </p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-2">
          Price Guide
        </h2>
        <p className="font-body text-sm text-gray-400 text-center mb-12">
          Simple pricing for nails you&apos;ll love to show off.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {grouped.map((col) => {
            const thumbnail = categoryThumbs[col.category.toLowerCase()]
            return (
              <div key={col.category}>
                {/* Category header — real thumbnail photo when we have one */}
                <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                  {thumbnail ? (
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={thumbnail}
                        alt={`${col.category} nail service`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-brand-navy flex items-center justify-center flex-shrink-0">
                      <span className="font-display text-2xl text-brand-gold">
                        {col.category.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <h3 className="font-display text-xl font-medium text-brand-navy">{col.category}</h3>
                </div>

                {/* Price rows */}
                {col.items.map((item) => (
                  <div key={item.name} className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-b-0">
                    <span className="font-body text-sm text-gray-600 min-w-0 mr-3">{item.name}</span>
                    <span className="font-display text-sm font-medium text-brand-navy flex-shrink-0">{formatPrice(item.price)}</span>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
