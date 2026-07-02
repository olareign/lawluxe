// app/api/admin/stats/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }           from 'next-auth'
import { adminAuthOptions }           from '@/lib/auth-admin'

export async function GET() {
  try {
    const session = await getServerSession(adminAuthOptions)
    if (!session || session.user.role !== 'admin') {
      return Response.json({ error: 'Unauthorised' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()

    // Run all counts in parallel — use targeted queries only
    const [
      ordersResult,
      pendingOrdersResult,
      totalBookingsResult,
      pendingBookingsResult,
      totalProductsResult,
    ] = await Promise.all([
      // Fetch only total_price + status for revenue calc (lightweight)
      supabase.from('orders').select('total_price, status'),
      // Pending orders count via DB
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      // Total bookings count via DB
      supabase.from('bookings').select('id', { count: 'exact', head: true }),
      // Pending bookings count via DB
      supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      // Total products count via DB
      supabase.from('products').select('id', { count: 'exact', head: true }),
    ])

    if (ordersResult.error)        throw ordersResult.error
    if (pendingOrdersResult.error)  throw pendingOrdersResult.error
    if (totalBookingsResult.error)  throw totalBookingsResult.error
    if (pendingBookingsResult.error) throw pendingBookingsResult.error
    if (totalProductsResult.error)  throw totalProductsResult.error

    const orders       = ordersResult.data ?? []
    const totalOrders  = orders.length
    const totalRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total_price), 0)

    return Response.json({
      totalOrders,
      totalRevenue,
      totalBookings:   totalBookingsResult.count   ?? 0,
      pendingRequests: (pendingOrdersResult.count ?? 0) + (pendingBookingsResult.count ?? 0),
      totalProducts:   totalProductsResult.count   ?? 0,
    })

  } catch (err) {
    console.error('[admin/stats GET] error:', err)
    return Response.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
