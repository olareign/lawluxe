// components/shared/SpecialistCard.tsx
import Image from 'next/image'
import { getInitials } from '@/lib/utils'
import type { Specialist } from '@/types'

export default function SpecialistCard({ specialist }: { specialist: Specialist }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-gray-100 mb-4">
        {specialist.photo_url ? (
          <Image
            src={specialist.photo_url}
            alt={`${specialist.name} — ${specialist.role}`}
            fill
            className="object-cover object-top"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <span className="font-display text-3xl text-gray-400">
              {getInitials(specialist.name)}
            </span>
          </div>
        )}
      </div>
      <p className="font-display text-base font-medium text-brand-navy">{specialist.name}</p>
      <p className="font-body text-sm text-gray-400 mt-0.5">{specialist.role}</p>
    </div>
  )
}
