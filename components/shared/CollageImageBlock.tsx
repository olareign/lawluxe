// components/shared/CollageImageBlock.tsx
import Image from 'next/image'
import { IMAGES } from '@/lib/images'

interface CollageImageBlockProps {
  backSrc?:  string
  frontSrc?: string
}

export default function CollageImageBlock({
  backSrc  = IMAGES.aboutBack,
  frontSrc = IMAGES.aboutFront,
}: CollageImageBlockProps) {
  return (
    <div className="relative w-full h-[480px] md:h-[540px]">
      {/* Gold accent — decorative */}
      <div
        className="absolute bottom-[-12px] left-[-12px] w-16 h-16 rounded-sm bg-brand-gold/20"
        style={{ zIndex: -1 }}
        aria-hidden="true"
      />

      {/* Back image — rotated CCW, sits behind */}
      <div className="absolute top-0 left-0 w-[72%] h-[82%] rounded-xl overflow-hidden shadow-sm rotate-[-3deg] z-0">
        <Image
          src={backSrc}
          alt="Nail detail close-up"
          fill
          className="object-cover"
        />
      </div>

      {/* Front image — straight, overlaps bottom-right */}
      <div className="absolute bottom-0 right-0 w-[68%] h-[76%] rounded-xl overflow-hidden shadow-md z-10">
        <Image
          src={frontSrc}
          alt="Finished nail art"
          fill
          className="object-cover"
        />
      </div>
    </div>
  )
}
