// components/home/TestimonialsSection.tsx
import TestimonialCard from '@/components/shared/TestimonialCard'
import type { Testimonial } from '@/types'

const fallbackTestimonials: Testimonial[] = [
  {
    id:            'fallback-1',
    customer_name: 'Amara Johnson',
    location:      'Lagos, Nigeria',
    quote:         'My Lawluxe pedicure was such a relaxing experience from start to finish. The products felt soothing, and the polish was applied with incredible care. My feet felt softer, refreshed, and healthier than ever. The treatment lasted longer than expected, and the staff made me feel comfortable the entire visit.',
    avatar_url:    null,
    is_visible:    true,
    display_order: 1,
    created_at:    '',
  },
  {
    id:            'fallback-2',
    customer_name: 'Chidinma Obi',
    location:      'Abuja, Nigeria',
    quote:         'The press-on nails I ordered were absolutely stunning. They arrived quickly and the quality was beyond what I expected. The customisation options made it so personal. I received so many compliments and everyone wanted to know where I got them from!',
    avatar_url:    null,
    is_visible:    true,
    display_order: 2,
    created_at:    '',
  },
  {
    id:            'fallback-3',
    customer_name: 'Blessing Adeyemi',
    location:      'Port Harcourt, Nigeria',
    quote:         'I came in for a wig revamp and walked out feeling completely transformed. The attention to detail was incredible. Lawluxe truly delivers on their promise of luxury and expertise. Already booked my next appointment!',
    avatar_url:    null,
    is_visible:    true,
    display_order: 3,
    created_at:    '',
  },
]

export default function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  const displayTestimonials = testimonials.length > 0 ? testimonials : fallbackTestimonials

  return (
    <section className="py-16 lg:py-20 bg-brand-cream" aria-label="Testimonials">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">
          Testimonials
        </p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-12">
          What Our Clients Say?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayTestimonials.map((t) => (
            <TestimonialCard key={t.id} testimonial={t} />
          ))}
        </div>
      </div>
    </section>
  )
}
