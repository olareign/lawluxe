// app/api/admin/stats/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'

export async function GET() {
  try {
    const session = await getServerSession(adminAuthOptions)
    if (!session || session.user.role !== 'admin') {
      return Response.json({ error: 'Unauthorised' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()

    // 1. Total Orders & Total Revenue
    const { data: ordersData, error: ordersError } = await supabase
      .from('orders')
      .select('total_price, status')
    if (ordersError) throw ordersError

    const totalOrders = ordersData.length
    const totalRevenue = (ordersData || [])
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total_price), 0)

    // 2. Total Bookings
    const { count: totalBookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('id', { count: 'exact', head: true })
    if (bookingsError) throw bookingsError

    // 3. Pending Tasks (Orders + Bookings)
    const pendingOrders = (ordersData || []).filter(o => o.status === 'pending').length
    
    const { count: pendingBookings, error: pendingBookingsError } = await supabase
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending')
    if (pendingBookingsError) throw pendingBookingsError

    // 4. Products Count
    const { count: totalProducts, error: productsError } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
    if (productsError) throw productsError

    return Response.json({
      totalOrders,
      totalRevenue,
      totalBookings: totalBookings ?? 0,
      pendingRequests: pendingOrders + (pendingBookings ?? 0),
      totalProducts: totalProducts ?? 0
    })
  } catch (err) {
    console.error('GET /api/admin/stats:', err)
    return Response.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
