// app/(public)/faq/page.tsx
import { getFAQs } from '@/lib/supabase'
import FaqAccordion from '@/components/faq/FaqAccordion'
import { MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export const metadata: Metadata = {
  title: 'FAQ — Lawluxe Nails',
  description: 'Frequently asked questions about Lawluxe Nails services, booking, products, and pricing.',
}

export default async function FaqPage() {
  const faqs = await getFAQs()

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Page header */}
      <div className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            Got Questions?
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4">
            Frequently Asked Questions
          </h1>
          <p className="font-body text-base text-gray-500 max-w-xl mx-auto">
            Everything you need to know about our services, products, and booking process.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {faqs.length > 0 ? (
          <FaqAccordion faqs={faqs} />
        ) : (
          <div className="text-center py-12">
            <p className="font-body text-gray-400">No FAQs available yet.</p>
          </div>
        )}

        {/* Still have questions CTA */}
        <div className="mt-16 bg-white rounded-2xl p-8 text-center border border-gray-200">
          <h2 className="font-display text-2xl font-medium text-brand-navy mb-3">
            Still have a question?
          </h2>
          <p className="font-body text-sm text-gray-500 mb-6">
            We&apos;re happy to help. Reach out to us directly on WhatsApp.
          </p>
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 px-6 py-3 rounded-md bg-[#25D366] text-white font-body text-sm font-medium transition-all duration-150 hover:bg-[#1DA851] active:scale-[0.98]"
          >
            <MessageCircle className="w-5 h-5" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}
