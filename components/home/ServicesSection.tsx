// components/home/ServicesSection.tsx
import { Sparkles, Droplets, Scissors, Crown } from 'lucide-react'

const services = [
  { icon: Sparkles, name: 'Manicure',   desc: 'Classic to luxury manicures that keep your hands looking polished and refined.' },
  { icon: Droplets, name: 'Pedicure',   desc: 'Relaxing pedicure treatments that leave your feet soft, clean, and beautiful.' },
  { icon: Scissors, name: 'Wig Revamp', desc: 'Professional wig restoration and styling to bring your hairpiece back to life.' },
  { icon: Crown,    name: 'Wigging',    desc: 'Expert wig installation and customisation for a natural, seamless look.' },
]

export default function ServicesSection() {
  return (
    <section className="py-16 bg-white" aria-label="Our Services">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">
          Nail Care Services
        </p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-10">
          Beautiful Nails, Crafted With Care And Style
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
          {services.map(({ icon: Icon, name, desc }) => (
            <div key={name} className="bg-brand-cream rounded-xl p-5 text-center transition-all duration-150 hover:shadow-md hover:-translate-y-1">
              <div className="w-11 h-11 rounded-full bg-brand-navy flex items-center justify-center mx-auto mb-3">
                <Icon className="w-5 h-5 text-brand-gold" />
              </div>
              <h3 className="font-display text-base font-medium text-brand-navy mb-2">{name}</h3>
              <p className="font-body text-xs text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
