// components/home/PricingTable.tsx
import { formatPrice } from '@/lib/utils'
import { IMAGES } from '@/lib/images'
import Image from 'next/image'

const pricingData = [
  {
    category:  'Manicure',
    thumbnail: IMAGES.manicureThumb,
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
    thumbnail: IMAGES.pedicureThumb,
    items: [
      { name: 'Classic Pedicure',          price: 10000 },
      { name: 'Organic Pedicure',          price: 12000 },
      { name: 'Gel Polish Pedicure',       price: 14000 },
      { name: 'Lux Spa Pedicure',          price: 18000 },
      { name: 'Deluxe Hot Stone Pedicure', price: 20000 },
    ],
  },
]

export default function PricingTable() {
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
          {pricingData.map((col) => (
            <div key={col.category}>
              {/* Category header — real thumbnail photo */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                  <Image
                    src={col.thumbnail}
                    alt={`${col.category} nail service`}
                    fill
                    className="object-cover"
                  />
                </div>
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
          ))}
        </div>
      </div>
    </section>
  )
}
