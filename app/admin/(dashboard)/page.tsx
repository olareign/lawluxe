// app/admin/(dashboard)/page.tsx
import { createServerSupabaseClient } from '@/lib/supabase-server'
import StatusBadge from '@/components/admin/StatusBadge'
import { formatPrice } from '@/lib/utils'
import { ShoppingCart, BookOpen, Package, Users } from 'lucide-react'

async function getStats() {
  const supabase = createServerSupabaseClient()
  const now      = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const [
    { count: totalOrders  },
    { count: monthOrders  },
    { count: pendingBooks },
    { count: totalProds   },
    { count: totalCusts   },
    { data:  recentOrders },
  ] = await Promise.all([
    supabase.from('orders').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id', { count: 'exact', head: true }).gte('created_at', monthStart),
    supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('customers').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5),
  ])

  return {
    totalOrders:  totalOrders  ?? 0,
    monthOrders:  monthOrders  ?? 0,
    pendingBooks: pendingBooks ?? 0,
    totalProds:   totalProds   ?? 0,
    totalCusts:   totalCusts   ?? 0,
    recentOrders: recentOrders ?? [],
  }
}

export default async function AdminDashboard() {
  const stats = await getStats()

  const statCards = [
    { label: 'Total Orders',      value: stats.totalOrders,  sub: `${stats.monthOrders} this month`, icon: ShoppingCart, color: 'text-blue-600'   },
    { label: 'Pending Bookings',  value: stats.pendingBooks, sub: 'Awaiting confirmation',           icon: BookOpen,     color: 'text-yellow-600' },
    { label: 'Total Products',    value: stats.totalProds,   sub: 'In your shop',                    icon: Package,      color: 'text-green-600'  },
    { label: 'Total Customers',   value: stats.totalCusts,   sub: 'Registered accounts',             icon: Users,        color: 'text-purple-600' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Dashboard</h1>
        <p className="font-body text-sm text-gray-500 mt-1">Welcome back. Here&apos;s what&apos;s happening.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <p className="font-body text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</p>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="font-display text-3xl font-semibold text-brand-navy">{value}</p>
            <p className="font-body text-xs text-gray-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-display text-lg font-medium text-brand-navy">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Order ID', 'Customer', 'Phone', 'Total', 'Status', 'Date'].map((h) => (
                  <th key={h} className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center font-body text-sm text-gray-400">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                stats.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-4 py-3 font-body text-sm font-medium text-brand-navy">{order.order_number}</td>
                    <td className="px-4 py-3 font-body text-sm text-brand-navy">{order.customer_name}</td>
                    <td className="px-4 py-3 font-body text-sm text-gray-500">{order.customer_phone}</td>
                    <td className="px-4 py-3 font-body text-sm text-brand-navy">{formatPrice(order.total_price)}</td>
                    <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                    <td className="px-4 py-3 font-body text-xs text-gray-400 whitespace-nowrap">
                      {new Date(order.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
