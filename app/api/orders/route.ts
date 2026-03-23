// app/api/orders/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'

export async function GET() {
  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('orders').select('*').order('created_at', { ascending: false })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(req: Request) {
  const body = await req.json()
  const { customer_name, customer_phone, items, total_price } = body

  if (!customer_name || !customer_phone || !items || !total_price) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const supabase = createServerSupabaseClient()
  
  // 1. Get count for reference
  const { count } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })

  const orderNumber = `ORD-${String((count ?? 0) + 1).padStart(5, '0')}`

  // 2. Save order
  const { data, error } = await supabase.from('orders').insert({
    order_number:   orderNumber,
    customer_name,
    customer_phone,
    items,
    total_price,
    status:         'pending',
  }).select().single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
