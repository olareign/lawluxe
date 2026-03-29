// components/layout/Navbar.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingCart, Menu, X, ChevronDown } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { cn } from '@/lib/utils'
import { signOut, useSession } from "next-auth/react"

// Primary links — always visible on desktop
const primaryLinks = [
  { label: 'About',    href: '/about'    },
  { label: 'Shop',     href: '/shop'     },
  { label: 'Services', href: '/services' },
  { label: 'Pricing',  href: '/pricing'  },
  { label: 'Gallery',  href: '/gallery'  },
]

// Secondary links — shown in "More" dropdown on desktop, full list on mobile
const secondaryLinks = [
  { label: 'Reviews',  href: '/reviews'  },
  { label: 'FAQ',      href: '/faq'      },
  { label: 'Location', href: '/location' },
]

const allLinks = [...primaryLinks, ...secondaryLinks]

export default function Navbar() {
  const pathname   = usePathname()
  const [itemCount, setItemCount] = useState(0)
  const [scrolled,      setScrolled]      = useState(false)
  const [menuOpen,      setMenuOpen]      = useState(false)
  const [dropdownOpen,  setDropdownOpen]  = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const cartItemCount = useCartStore((s) => s.itemCount)

  useEffect(() => {
    setItemCount(cartItemCount())
  }, [cartItemCount])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false)
    setDropdownOpen(false)
  }, [pathname])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const isSecondaryActive = secondaryLinks.some((l) => pathname === l.href)

  const { data: session, status } = useSession()
  
  if (status === "loading") return null
  
  const handleSignOut = async () => {
    await signOut({ redirect: false })

    localStorage.clear()
    sessionStorage.clear()

    window.location.href = "/login"
  }

  return (
    <>
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-40 bg-brand-cream/95 backdrop-blur-md border-b border-gray-200 transition-shadow duration-150',
        scrolled && 'shadow-sm',
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="font-display text-xl font-semibold text-brand-navy tracking-tight flex-shrink-0">
            Lawluxe Nails
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3 py-1.5 rounded-md font-body text-sm font-medium transition-colors duration-150',
                  pathname === link.href
                    ? 'text-brand-navy bg-gray-100'
                    : 'text-gray-500 hover:text-brand-navy hover:bg-gray-50',
                )}
              >
                {link.label}
              </Link>
            ))}

            {/* "More" dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                aria-label="More navigation links"
                className={cn(
                  'flex items-center gap-1 px-3 py-1.5 rounded-md font-body text-sm font-medium transition-colors duration-150',
                  isSecondaryActive
                    ? 'text-brand-navy bg-gray-100'
                    : 'text-gray-500 hover:text-brand-navy hover:bg-gray-50',
                )}
              >
                More
                <ChevronDown className={cn('w-4 h-4 transition-transform duration-150', dropdownOpen && 'rotate-180')} />
              </button>

              {dropdownOpen && (
                <div className="absolute top-full left-0 mt-1 w-44 bg-white rounded-xl border border-gray-200 shadow-md py-1 z-50">
                  {secondaryLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        'block px-4 py-2.5 font-body text-sm transition-colors duration-150',
                        pathname === link.href
                          ? 'text-brand-navy font-medium bg-gray-50'
                          : 'text-gray-500 hover:text-brand-navy hover:bg-gray-50',
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Cart */}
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

            {/* Book Now CTA */}
            <Link
              href="/booking"
              className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-xs rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light"
            >
              Book Now
            </Link>
            
            {/* Book Now CTA */}
            {status === "authenticated" && (
              <button 
                onClick={() => handleSignOut()}
                className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-xs rounded-md bg-red-500 text-brand-cream font-body font-medium tracking-wide border border-red-500 transition-all duration-150 hover:bg-red-600"
              >
                Log Out
              </button>
            )}

            {/* Mobile hamburger */}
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

      {/* Mobile full-screen drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-brand-navy/60 lg:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="absolute top-16 left-0 right-0 bg-brand-cream border-b border-gray-200 px-6 py-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* All links in mobile drawer */}
            <div className="space-y-1">
              {allLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'block px-3 py-3 rounded-lg font-body text-base font-medium transition-colors duration-150',
                    pathname === link.href
                      ? 'bg-brand-navy text-brand-cream'
                      : 'text-gray-600 hover:bg-gray-100',
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-4 pt-4 space-y-2 border-t border-gray-200">
              <Link
                href="/booking"
                className="block w-full text-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium"
              >
                Book an Appointment
              </Link>
              { status === "authenticated" && (
                <button
                onClick={() => handleSignOut()}
                className="block w-full text-center px-6 py-3 rounded-md bg-red-500 text-brand-cream font-body text-sm font-medium"
              >
                Log Out
              </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
