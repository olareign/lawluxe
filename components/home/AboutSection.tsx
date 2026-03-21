// components/home/AboutSection.tsx
import Link from 'next/link'
import CollageImageBlock from '@/components/shared/CollageImageBlock'

export default function AboutSection() {
  return (
    <section className="py-20 bg-brand-cream overflow-hidden" aria-label="About Lawluxe">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <CollageImageBlock />
          <div>
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-3">About Lawluxe</p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-brand-navy leading-tight mb-5">
              Nails That Shine With Expert Care And True Artistic Creativity
            </h2>
            <p className="font-body text-base text-gray-500 leading-relaxed mb-4">
              Your nails deserve the best. At Lawluxe, every manicure and pedicure is performed with precision, using high-quality products that strengthen and protect.
            </p>
            <p className="font-body text-base text-gray-500 leading-relaxed mb-8">
              Whether you prefer a clean, natural finish or a statement-making design, our team ensures your nails stay beautiful, healthy, and strong.
            </p>
            <Link href="/about" className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm rounded-md bg-transparent text-brand-navy font-body font-medium tracking-wide border border-brand-gold transition-all duration-150 hover:bg-brand-gold hover:text-brand-navy active:scale-[0.98]">
              More About Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
