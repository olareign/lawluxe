// components/admin/AdminSidebar.tsx
'use client'

import Link       from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut }     from 'next-auth/react'
import {
  LayoutDashboard, Package, ShoppingCart, Calendar, BookOpen,
  Image, Users, Star, Wrench, DollarSign, HelpCircle, MapPin,
  LogOut, X, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { cn }          from '@/lib/utils'
import { useSidebar }  from './AdminSidebarContext'

const navItems = [
  { label: 'Dashboard',    href: '/admin',              icon: LayoutDashboard },
  { label: 'Products',     href: '/admin/products',     icon: Package         },
  { label: 'Orders',       href: '/admin/orders',       icon: ShoppingCart    },
  { label: 'Schedule',     href: '/admin/schedule',     icon: Calendar        },
  { label: 'Bookings',     href: '/admin/bookings',     icon: BookOpen        },
  { label: 'Gallery',      href: '/admin/gallery',      icon: Image           },
  { label: 'Specialists',  href: '/admin/specialists',  icon: Users           },
  { label: 'Testimonials', href: '/admin/testimonials', icon: Star            },
  { label: 'Services',     href: '/admin/services',     icon: Wrench          },
  { label: 'Pricing',      href: '/admin/pricing',      icon: DollarSign      },
  { label: 'FAQs',         href: '/admin/faqs',           icon: HelpCircle      },
  { label: 'Location',     href: '/admin/location',     icon: MapPin          },
]

export default function AdminSidebar() {
  const pathname                              = usePathname()
  const { open, collapsed, toggleCollapse, closeDrawer } = useSidebar()

  function isActive(href: string) {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  const sidebarWidth = collapsed ? 'lg:w-16' : 'lg:w-64'

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo area */}
      <div className={cn(
        'flex items-center border-b border-white/10 flex-shrink-0',
        collapsed ? 'px-3 py-5 justify-center' : 'px-6 py-5 justify-between',
      )}>
        {!collapsed && (
          <div>
            <p className="font-display text-base font-semibold text-brand-cream tracking-tight leading-tight">
              Lawluxe Nails
            </p>
            <p className="font-body text-xs text-brand-cream/40 mt-0.5">Admin</p>
          </div>
        )}
        {/* Desktop collapse toggle */}
        <button
          onClick={toggleCollapse}
          className="hidden lg:flex items-center justify-center w-7 h-7 rounded-md text-brand-cream/40 hover:text-brand-cream hover:bg-white/10 transition-colors duration-150 flex-shrink-0"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
        {/* Mobile close button */}
        <button
          onClick={closeDrawer}
          className="lg:hidden flex items-center justify-center w-7 h-7 rounded-md text-brand-cream/40 hover:text-brand-cream hover:bg-white/10 transition-colors duration-150"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Nav items */}
      <nav
        className="flex-1 overflow-y-auto py-3 scrollbar-none"
        aria-label="Admin navigation"
      >
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={closeDrawer}
              title={collapsed ? label : undefined}
              className={cn(
                'flex items-center gap-3 font-body text-sm font-medium transition-colors duration-150 mb-0.5',
                collapsed
                  ? 'mx-1.5 px-0 py-3 my-2 rounded-md justify-center'
                  : 'mx-3 px-3 py-3 my-2 rounded-md',
                active
                  ? 'text-brand-navy bg-brand-gold'
                  : 'text-brand-cream/60 hover:text-brand-cream hover:bg-white/5',
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className={cn(
        'border-t border-white/10 flex-shrink-0',
        collapsed ? 'px-1.5 py-4' : 'px-6 py-4',
      )}>
        <button
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
          title={collapsed ? 'Sign Out' : undefined}
          className={cn(
            'flex items-center gap-3 font-body text-sm font-medium text-brand-cream/60 hover:text-brand-cream transition-colors duration-150 w-full',
            collapsed ? 'justify-center' : '',
          )}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* ── Desktop sidebar ─────────────────────────────────────── */}
      <aside className={cn(
        'hidden lg:flex flex-col fixed left-0 top-0 h-full bg-brand-navy z-30 transition-all duration-200',
        sidebarWidth,
      )}>
        <SidebarContent />
      </aside>

      {/* ── Mobile overlay backdrop ──────────────────────────────── */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-brand-navy/60 backdrop-blur-sm"
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile drawer ────────────────────────────────────────── */}
      <aside className={cn(
        'lg:hidden fixed left-0 top-0 h-full w-72 bg-brand-navy z-50 flex flex-col transition-transform duration-200 ease-in-out shadow-xl',
        open ? 'translate-x-0' : '-translate-x-full',
      )}>
        <SidebarContent />
      </aside>
    </>
  )
}
