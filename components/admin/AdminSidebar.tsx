// components/admin/AdminSidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Calendar, 
  Image, 
  Users, 
  MessageSquare, 
  Tag, 
  HelpCircle, 
  MapPin, 
  Scissors,
  LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { signOut } from 'next-auth/react'

const navItems = [
  { label: 'Dashboard',  href: '/admin',             icon: LayoutDashboard },
  { label: 'Orders',     href: '/admin/orders',      icon: ShoppingBag },
  { label: 'Products',   href: '/admin/products',    icon: Tag },
  { label: 'Bookings',   href: '/admin/bookings',    icon: Calendar },
  { label: 'Schedule',   href: '/admin/schedule',    icon: Calendar },
  { label: 'Services',   href: '/admin/services',    icon: Scissors },
  { label: 'Pricing',    href: '/admin/pricing',     icon: Tag },
  { label: 'Gallery',    href: '/admin/gallery',     icon: Image },
  { label: 'Specialists', href: '/admin/specialists', icon: Users },
  { label: 'Reviews',    href: '/admin/testimonials', icon: MessageSquare },
  { label: 'FAQs',       href: '/admin/faqs',        icon: HelpCircle },
  { label: 'Location',   href: '/admin/location',    icon: MapPin },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-brand-navy flex flex-col z-30 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
      {/* Logo area */}
      <div className="px-6 py-5 border-b border-white/10">
        <Link href="/admin" className="font-display text-xl font-semibold text-brand-cream tracking-tight">
          Lawluxe Admin
        </Link>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-6 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'mx-3 px-3 py-2.5 rounded-md flex items-center gap-3 font-body text-sm font-medium transition-colors duration-150',
                isActive
                  ? 'text-brand-navy bg-brand-gold'
                  : 'text-brand-cream/60 hover:text-brand-cream hover:bg-white/5'
              )}
            >
              <Icon className={cn('w-4 h-4', isActive ? 'text-brand-navy' : 'text-brand-cream/40')} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Logout button area */}
      <div className="px-6 py-5 border-t border-white/10">
        <button
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
          className="flex items-center gap-3 font-body text-sm font-medium text-brand-cream/60 hover:text-brand-cream transition-colors duration-150"
        >
          <LogOut className="w-4 h-4 text-brand-cream/40" />
          Logout
        </button>
      </div>
    </div>
  )
}
