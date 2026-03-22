'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Instagram, MessageCircle, MapPin } from 'lucide-react'

export default function Footer() {
  const [year, setYear] = useState(new Date().getFullYear())
  const waLink = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`

  useEffect(() => {
    setYear(new Date().getFullYear())
  }, [])

  return (
    <footer className="bg-brand-navy text-brand-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-2 md:grid-cols-4 gap-10">

        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <p className="font-display text-xl font-semibold text-brand-cream tracking-tight mb-3">
            Lawluxe Nails
          </p>
          <p className="font-body text-sm text-brand-cream/60 leading-relaxed mb-6 max-w-[220px]">
            Premium nail care and custom nail designs in Nigeria.
          </p>
          <div className="flex items-center gap-4">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-brand-cream/60 hover:text-brand-gold transition-colors duration-150">
              <Instagram className="w-5 h-5" />
            </a>
            <a href={waLink} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="text-brand-cream/60 hover:text-brand-gold transition-colors duration-150">
              <MessageCircle className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Quick Links — col 2 */}
        <div>
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-cream/30 mb-5">Services</p>
          <ul className="space-y-3">
            {[
              { label: 'Shop',     href: '/shop'     },
              { label: 'Services', href: '/services' },
              { label: 'Pricing',  href: '/pricing'  },
              { label: 'Gallery',  href: '/gallery'  },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="font-body text-sm text-brand-cream/60 hover:text-brand-gold transition-colors duration-150">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Info Links — col 3 */}
        <div>
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-cream/30 mb-5">Info</p>
          <ul className="space-y-3">
            {[
              { label: 'Book',     href: '/booking'  },
              { label: 'Reviews',  href: '/reviews'  },
              { label: 'FAQ',      href: '/faq'      },
              { label: 'Location', href: '/location' },
              { label: 'About',    href: '/about'    },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="font-body text-sm text-brand-cream/60 hover:text-brand-gold transition-colors duration-150">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-cream/30 mb-5">Contact</p>
          <ul className="space-y-3">
            <li>
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="font-body text-sm text-brand-cream/60 hover:text-brand-gold transition-colors duration-150 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 flex-shrink-0" />
                WhatsApp Us
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 flex-shrink-0 text-brand-cream/60 mt-0.5" />
              <span className="font-body text-sm text-brand-cream/60">Nigeria</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-body text-xs text-brand-cream/40">© {year} Lawluxe Nails. All rights reserved.</p>
          <p className="font-body text-xs text-brand-cream/40">Built with care in Nigeria 🇳🇬</p>
        </div>
      </div>
    </footer>
  )
}
