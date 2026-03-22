// components/faq/FaqAccordion.tsx
'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { FAQ } from '@/types'

const categoryLabels: Record<string, string> = {
  general:  'General',
  booking:  'Booking',
  products: 'Products',
  pricing:  'Pricing',
}

function FaqItem({ faq }: { faq: FAQ }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
      <button
        className="w-full flex items-center justify-between px-6 py-5 text-left transition-colors duration-150 hover:bg-gray-50"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="font-display text-base font-medium text-brand-navy pr-4">
          {faq.question}
        </span>
        <ChevronDown
          className={cn(
            'w-5 h-5 text-brand-gold flex-shrink-0 transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>
      {open && (
        <div className="px-6 pb-5 border-t border-gray-100">
          <p className="font-body text-sm text-gray-500 leading-relaxed pt-4">
            {faq.answer}
          </p>
        </div>
      )}
    </div>
  )
}

export default function FaqAccordion({ faqs }: { faqs: FAQ[] }) {
  const categories = [...new Set(faqs.map((f) => f.category))]

  return (
    <div className="space-y-12">
      {categories.map((cat) => (
        <div key={cat}>
          <h2 className="font-display text-xl font-medium text-brand-navy mb-5">
            {categoryLabels[cat] ?? cat}
          </h2>
          <div className="space-y-3">
            {faqs
              .filter((f) => f.category === cat)
              .map((faq) => (
                <FaqItem key={faq.id} faq={faq} />
              ))}
          </div>
        </div>
      ))}
    </div>
  )
}
