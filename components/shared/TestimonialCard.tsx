// components/shared/TestimonialCard.tsx
import Image from 'next/image'
import { getInitials, truncate } from '@/lib/utils'
import type { Testimonial } from '@/types'
import StarRating from './StarRating'

export default function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 flex flex-col gap-4">
      <StarRating />
      <p className="font-body text-sm text-brand-navy leading-relaxed italic line-clamp-4 flex-1">
        &ldquo;{truncate(testimonial.quote, 200)}&rdquo;
      </p>
      <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
        <div className="relative w-8 h-8 rounded-full bg-brand-gold/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {testimonial.avatar_url ? (
            <Image
              src={testimonial.avatar_url}
              alt={testimonial.customer_name}
              fill
              className="object-cover"
            />
          ) : (
            <span className="font-body text-xs font-medium text-brand-gold-dark">
              {getInitials(testimonial.customer_name)}
            </span>
          )}
        </div>
        <div>
          <p className="font-body text-sm font-medium text-brand-navy">{testimonial.customer_name}</p>
          {testimonial.location && (
            <p className="font-body text-xs text-gray-400">{testimonial.location}</p>
          )}
        </div>
      </div>
    </div>
  )
}
