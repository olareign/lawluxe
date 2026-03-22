// components/home/SpecialistsSection.tsx
import SpecialistCard from '@/components/shared/SpecialistCard'
import { IMAGES } from '@/lib/images'
import type { Specialist } from '@/types'

const fallbackSpecialists: Specialist[] = [
  {
    id:            'fallback-1',
    name:          'Adaeze Okonkwo',
    role:          'Senior Nail Artist',
    bio:           'Master of intricate designs and luxury finishes.',
    avatar_url:    IMAGES.specialists[0],
    photo_url:     IMAGES.specialists[0],
    display_order: 1,
    created_at:    '',
  },
  {
    id:            'fallback-2',
    name:          'Chisom Eze',
    role:          'Nail Technician',
    bio:           'Expert in precision manicures and long-lasting care.',
    avatar_url:    IMAGES.specialists[1],
    photo_url:     IMAGES.specialists[1],
    display_order: 2,
    created_at:    '',
  },
  {
    id:            'fallback-3',
    name:          'Ngozi Bello',
    role:          'Wig & Nail Specialist',
    bio:           'Dual expertise in premium wigging and artistic nails.',
    avatar_url:    IMAGES.specialists[2],
    photo_url:     IMAGES.specialists[2],
    display_order: 3,
    created_at:    '',
  },
]

export default function SpecialistsSection({ specialists }: { specialists: Specialist[] }) {
  // Use DB data if available, otherwise show fallback specialists
  const displaySpecialists = specialists.length > 0 ? specialists : fallbackSpecialists

  return (
    <section className="py-16 lg:py-20 bg-white" aria-label="Our Specialists">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">
          Our Specialists
        </p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-3">
          Our Nail Specialists
        </h2>
        <p className="font-body text-sm text-gray-400 text-center max-w-xl mx-auto mb-12">
          The Lawluxe team is passionate about nails. From classic manicures to advanced nail art, our specialists combine creativity, technique, and care to deliver flawless results.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {displaySpecialists.map((s) => (
            <SpecialistCard key={s.id} specialist={s} />
          ))}
        </div>
      </div>
    </section>
  )
}
