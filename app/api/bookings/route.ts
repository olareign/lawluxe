// app/api/bookings/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'
import { customerAuthOptions } from '@/lib/auth-customer'

export async function POST(request: Request) {
  try {
    const session = await getServerSession(customerAuthOptions)
    if (!session) {
      return Response.json({ error: 'You must be logged in to book.' }, { status: 401 })
    }

    const payload = await request.json()
    const { service_type, slot_id, customer_name, customer_phone, notes } = payload

    if (!service_type || !slot_id || !customer_name || !customer_phone) {
      return Response.json({ error: 'Missing required fields.' }, { status: 400 })
    }

    const supabase    = createServerSupabaseClient()
    const customerId  = session.user.id

    // Generate booking reference
    const { count } = await supabase
      .from('bookings')
      .select('id', { count: 'exact', head: true })

    const bookingReference = `LLX-${String((count ?? 0) + 1).padStart(5, '0')}`

    // Insert booking
    const { error: bookingError } = await supabase.from('bookings').insert({
      booking_reference: bookingReference,
      customer_id:       customerId,
      customer_name:     customer_name.trim(),
      customer_phone:    customer_phone.trim(),
      service_type,
      slot_id,
      notes:             notes?.trim() ?? null,
      status:            'pending',
    })

    if (bookingError) throw bookingError

    // Mark slot unavailable
    await supabase.from('slots').update({ is_available: false }).eq('id', slot_id)

    return Response.json({ bookingReference }, { status: 201 })
  } catch (err) {
    console.error('POST /api/bookings:', err)
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}

export async function GET() {
  // Check for Admin session first
  let session = await getServerSession(adminAuthOptions)
  const isAdmin = !!(session && session.user.role === 'admin')

  if (!isAdmin) {
    // Check for Customer session
    session = await getServerSession(customerAuthOptions)
  }

  if (!session) return Response.json({ error: 'Unauthorised' }, { status: 401 })

  const supabase = createServerSupabaseClient()
  let query = supabase
    .from('bookings')
    .select('*, slots(date, start_time, end_time)')

  // If not admin, only show own bookings
  if (!isAdmin) {
    query = query.eq('customer_id', session.user.id)
  }

  const { data, error } = await query.order('created_at', { ascending: false })
  
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}
