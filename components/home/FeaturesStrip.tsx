// components/home/FeaturesStrip.tsx
import { MapPin, Sparkles, Palette } from 'lucide-react'

const features = [
  { icon: MapPin,   title: 'Convenient Location', desc: 'Visit us in a welcoming space designed for nail care and relaxation.' },
  { icon: Sparkles, title: 'Expert Nail Artists',  desc: 'Skilled professionals who perfect every detail, from shaping to finishing.' },
  { icon: Palette,  title: 'Creative Nail Designs', desc: 'Classic styles or bold art — we craft looks that match your personality.' },
]

export default function FeaturesStrip() {
  return (
    <section className="py-12 bg-brand-navy" aria-label="Features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:divide-x md:divide-white/10">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center px-6 pb-6 md:pb-2">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-brand-gold" />
              </div>
              <h3 className="font-display text-base font-medium text-brand-cream mb-2">{title}</h3>
              <p className="font-body text-[13px] text-brand-cream/60 leading-relaxed max-w-[220px]">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
