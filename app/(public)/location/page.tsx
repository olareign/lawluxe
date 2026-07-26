// app/(public)/location/page.tsx
import { getLocationSettings } from '@/lib/supabase'
import { MapPin, Phone, Clock, MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export const metadata: Metadata = {
  title: 'Location & Hours — Lawluxe Nails',
  description: 'Find Lawluxe Nails. Our address, opening hours, and contact details.',
}

export default async function LocationPage() {
  const location = await getLocationSettings()

  const address    = location?.address_line1 ?? 'Lagos, Nigeria'
  const city       = location?.city          ?? 'Lagos'
  const phone      = location?.phone         ?? '+2347042505062'
  const waNumber   = location?.whatsapp      ?? '2347042505062'
  const hours      = location?.opening_hours ?? []
  const mapSrc     = location?.google_maps_embed_url ?? 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d253682.46388637395!2d3.1438754!3d6.5483!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103b8b2ae68280c1%3A0xdc9e87a367c3d9cb!2sLagos!5e0!3m2!1sen!2sng!4v1234567890'

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Page header */}
      <div className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            Visit Us
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4">
            Our Location
          </h1>
          <p className="font-body text-base text-gray-500 max-w-xl mx-auto">
            Come visit us in {city}. We&apos;d love to see you.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Left — Map embed */}
          <div className="rounded-2xl overflow-hidden shadow-sm border border-gray-200 aspect-[4/3] lg:aspect-auto lg:min-h-[500px]">
            <iframe
              src={mapSrc}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '400px' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Lawluxe Nails location map"
            />
          </div>

          {/* Right — Contact details */}
          <div className="space-y-8">
            {/* Address */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-brand-navy flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-brand-gold" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-medium text-brand-navy mb-1">Address</h2>
                  <p className="font-body text-sm text-gray-500">{address}</p>
                  {location?.address_line2 && (
                    <p className="font-body text-sm text-gray-500">{location.address_line2}</p>
                  )}
                  <p className="font-body text-sm text-gray-500">{city}, {location?.state}</p>
                  <p className="font-body text-sm text-gray-500">{location?.country}</p>
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-brand-navy flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-brand-gold" />
                </div>
                <div className="space-y-2 w-full">
                  <h2 className="font-display text-lg font-medium text-brand-navy mb-1">Contact</h2>
                  <a href={`tel:${phone}`} className="block font-body text-sm text-gray-500 hover:text-brand-navy transition-colors duration-150">
                    {phone}
                  </a>
                  {location?.email && (
                    <a href={`mailto:${location.email}`} className="block font-body text-sm text-gray-500 hover:text-brand-navy transition-colors duration-150">
                      {location.email}
                    </a>
                  )}
                  <a
                    href={`https://wa.me/${waNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-md bg-[#25D366] text-white font-body text-xs font-medium transition-all duration-150 hover:bg-[#1DA851]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>

            {/* Opening hours */}
            {hours.length > 0 && (
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-brand-navy flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Clock className="w-5 h-5 text-brand-gold" />
                  </div>
                  <div className="flex-1">
                    <h2 className="font-display text-lg font-medium text-brand-navy mb-3">Opening Hours</h2>
                    <div className="space-y-2">
                      {hours.map((h) => (
                        <div key={h.day} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-b-0">
                          <span className="font-body text-sm font-medium text-brand-navy">{h.day}</span>
                          <span className={`font-body text-sm ${h.hours === 'Closed' ? 'text-red-400' : 'text-gray-500'}`}>
                            {h.hours}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
