// components/layout/Navbar.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingCart, Menu, X } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { cn } from '@/lib/utils'

const navLinks = [
  { label: 'Shop',    href: '/shop'    },
  { label: 'Gallery', href: '/gallery' },
  { label: 'About',   href: '/about'   },
]

export default function Navbar() {
  const pathname  = usePathname()
  const itemCount = useCartStore((s) => s.itemCount())
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [pathname])

  return (
    <>
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-40 bg-brand-cream/95 backdrop-blur-md border-b border-gray-200 transition-shadow duration-150',
        scrolled && 'shadow-sm',
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="font-display text-xl font-semibold text-brand-navy tracking-tight flex-shrink-0">
            Lawluxe Nails
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'font-body text-sm font-medium transition-colors duration-150',
                  pathname === link.href ? 'text-brand-navy' : 'text-gray-500 hover:text-brand-navy',
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/cart"
              aria-label={`View cart, ${itemCount} item${itemCount !== 1 ? 's' : ''}`}
              className="relative p-2 text-brand-navy hover:text-brand-gold transition-colors duration-150"
            >
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-gold text-brand-navy rounded-full text-[10px] font-medium flex items-center justify-center">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>

            <Link
              href="/booking"
              className="hidden lg:inline-flex items-center justify-center gap-2 px-4 py-2 text-xs rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light"
            >
              Book Now
            </Link>

            <button
              className="lg:hidden p-2 text-brand-navy"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-brand-navy/50 lg:hidden" onClick={() => setMenuOpen(false)}>
          <div
            className="absolute top-16 left-0 right-0 bg-brand-cream border-b border-gray-200 px-6 py-6 space-y-1"
            onClick={(e) => e.stopPropagation()}
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block font-body text-base font-medium text-gray-600 py-3 border-b border-gray-100 last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4">
              <Link
                href="/booking"
                className="block w-full text-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium"
              >
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
