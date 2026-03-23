// components/admin/AdminTopbar.tsx
'use client'

import { usePathname } from 'next/navigation'
import { Menu }        from 'lucide-react'
import { useSidebar }  from './AdminSidebarContext'

// Map path → page title
const pageTitles: Record<string, string> = {
  '/admin':               'Dashboard',
  '/admin/products':      'Products',
  '/admin/orders':        'Orders',
  '/admin/schedule':      'Schedule',
  '/admin/bookings':      'Bookings',
  '/admin/gallery':       'Gallery',
  '/admin/specialists':   'Specialists',
  '/admin/testimonials':  'Testimonials',
  '/admin/services':      'Services',
  '/admin/pricing':       'Pricing',
  '/admin/faqs':          'FAQs',
  '/admin/location':      'Location & Hours',
}

export default function AdminTopbar() {
  const pathname  = usePathname()
  const { toggleOpen } = useSidebar()

  const title = pageTitles[pathname] ?? 'Admin'

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 gap-4 sticky top-0 z-20 shadow-sm">
      {/* Hamburger — mobile only */}
      <button
        onClick={toggleOpen}
        className="lg:hidden flex items-center justify-center w-9 h-9 rounded-md text-gray-500 hover:text-brand-navy hover:bg-gray-100 transition-colors duration-150 flex-shrink-0"
        aria-label="Open navigation menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      <h1 className="font-display text-lg font-medium text-brand-navy flex-1 truncate">
        {title}
      </h1>

      {/* Admin badge */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-brand-navy flex items-center justify-center">
          <span className="font-body text-xs font-medium text-brand-cream">A</span>
        </div>
        <span className="hidden sm:block font-body text-xs text-gray-500">Admin</span>
      </div>
    </header>
  )
}
