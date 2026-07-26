// app/(public)/reviews/page.tsx
import { getTestimonials } from '@/lib/supabase'
import TestimonialCard from '@/components/shared/TestimonialCard'
import type { Metadata } from 'next'

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export const metadata: Metadata = {
  title: 'Reviews — Lawluxe Nails',
  description: 'See what our clients say about Lawluxe Nails. Real reviews from real customers across Nigeria.',
}

export default async function ReviewsPage() {
  const testimonials = await getTestimonials()

  const fallback = [
    { id: 'f1', customer_name: 'Amara Johnson', location: 'Lagos, Nigeria', quote: 'My Lawluxe pedicure was such a relaxing experience from start to finish. The products felt soothing and the staff made me feel comfortable the entire visit.', avatar_url: null, is_visible: true, display_order: 1, created_at: '' },
    { id: 'f2', customer_name: 'Chidinma Obi', location: 'Abuja, Nigeria', quote: 'The press-on nails I ordered were absolutely stunning. The quality was beyond what I expected and I received so many compliments!', avatar_url: null, is_visible: true, display_order: 2, created_at: '' },
    { id: 'f3', customer_name: 'Blessing Adeyemi', location: 'Port Harcourt, Nigeria', quote: 'I came in for a wig revamp and walked out feeling completely transformed. Lawluxe truly delivers on their promise of luxury.', avatar_url: null, is_visible: true, display_order: 3, created_at: '' },
    { id: 'f4', customer_name: 'Folake Adesuyi', location: 'Ibadan, Nigeria', quote: 'Absolutely love my gel manicure! The attention to detail is incredible. My nails have never looked this polished. Highly recommend Lawluxe to anyone.', avatar_url: null, is_visible: true, display_order: 4, created_at: '' },
    { id: 'f5', customer_name: 'Ngozi Chukwu', location: 'Enugu, Nigeria', quote: 'The booking process was so easy and the team was very professional. My appointment started on time and the results were perfect. Will definitely be back.', avatar_url: null, is_visible: true, display_order: 5, created_at: '' },
    { id: 'f6', customer_name: 'Adaeze Nwosu', location: 'Lagos, Nigeria', quote: 'I ordered a custom press-on set and it arrived looking gorgeous. The sizing was perfect and they lasted nearly three weeks. Outstanding quality.', avatar_url: null, is_visible: true, display_order: 6, created_at: '' },
  ]

  const displayTestimonials = testimonials.length > 0 ? testimonials : fallback

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Page header */}
      <div className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            Client Reviews
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4">
            What Our Clients Say
          </h1>
          <p className="font-body text-base text-gray-500 max-w-xl mx-auto">
            Real experiences from our valued clients across Nigeria and beyond.
          </p>
        </div>
      </div>

      {/* Reviews grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayTestimonials.map((t) => (
            <TestimonialCard key={t.id} testimonial={t} />
          ))}
        </div>
      </div>
    </div>
  )
}
