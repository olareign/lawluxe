// app/admin/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { ShoppingBag, Calendar, Tag, Activity, TrendingUp, AlertCircle, Loader2 } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'

interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  totalBookings: number
  pendingRequests: number
  totalProducts: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/admin/stats')
        const data = await res.json()
        setStats(data)
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-brand-gold" />
      </div>
    )
  }

  const cards = [
    {
      label: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      href: '/admin/orders'
    },
    {
      label: 'Total Bookings',
      value: stats?.totalBookings ?? 0,
      icon: Calendar,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      href: '/admin/bookings'
    },
    {
      label: 'Pending Requests',
      value: stats?.pendingRequests ?? 0,
      icon: AlertCircle,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50',
      href: '/admin/orders',
      status: (stats?.pendingRequests ?? 0) > 0 ? 'attention' : 'ok'
    },
    {
      label: 'Revenue',
      value: formatPrice(stats?.totalRevenue ?? 0),
      icon: TrendingUp,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      label: 'Total Products',
      value: stats?.totalProducts ?? 0,
      icon: Tag,
      color: 'text-brand-navy',
      bg: 'bg-gray-50',
      href: '/admin/products'
    },
    {
      label: 'Site Activity',
      value: 'Live',
      icon: Activity,
      color: 'text-status-success',
      bg: 'bg-status-success/10'
    }
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium text-brand-navy">Overview</h1>
          <p className="font-body text-sm text-gray-500">A high-level look at Lawluxe Nails business metrics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => {
          const Icon = card.icon
          const Wrapper = card.href ? Link : 'div'
          
          return (
            <Wrapper 
              key={card.label} 
              href={card.href || '#'}
              className={`p-6 rounded-2xl border border-gray-100 shadow-sm transition-all duration-300 ${
                card.href ? 'hover:shadow-md hover:border-brand-gold/20 hover:-translate-y-1 bg-white' : 'bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${card.bg}`}>
                  <Icon className={`w-5 h-5 ${card.color}`} />
                </div>
                {card.status === 'attention' && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
                  </span>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-1">{card.label}</p>
                <p className="text-2xl font-display font-semibold text-brand-navy">{card.value}</p>
              </div>
            </Wrapper>
          )
        })}
      </div>

      {/* Quick Actions / Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
        <div className="bg-brand-navy rounded-2xl p-8 text-brand-cream overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl transition-transform duration-500 group-hover:scale-110" />
          <div className="relative z-10">
            <h2 className="font-display text-2xl font-medium mb-2">Inventory Low?</h2>
            <p className="font-body text-sm text-brand-cream/60 mb-8 max-w-[280px]">Add new custom sets or restock kits in the products panel.</p>
            <Link 
              href="/admin/products"
              className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-gold text-brand-navy font-body text-sm font-medium tracking-wide transition-all hover:bg-brand-gold-dark active:scale-[0.98]"
            >
              Manage Products
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm flex flex-col justify-center">
          <h2 className="font-display text-2xl font-medium text-brand-navy mb-2">Schedule Today</h2>
          <p className="font-body text-sm text-gray-500 mb-8 max-w-[280px]">View and manage your appointments for today and the coming week.</p>
          <div className="flex gap-4">
            <Link 
              href="/admin/bookings"
              className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide transition-all hover:bg-brand-navy-light active:scale-[0.98]"
            >
              Bookings
            </Link>
            <Link 
              href="/admin/schedule"
              className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-transparent text-brand-navy font-body text-sm font-medium tracking-wide border border-gray-200 transition-all hover:bg-gray-50 active:scale-[0.98]"
            >
              Slots
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
