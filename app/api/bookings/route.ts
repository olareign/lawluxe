// app/api/bookings/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }           from 'next-auth'
import { adminAuthOptions }           from '@/lib/auth-admin'
import { customerAuthOptions }        from '@/lib/auth-customer'
import { sendEmail }                  from '@/lib/email'
import { emailType }                  from '@/types'
import { z }                          from 'zod'

const bookingSchema = z.object({
  service_type:   z.enum(['manicure', 'pedicure', 'wig_revamp', 'wigging']),
  slot_id:        z.string().uuid('Invalid slot ID'),
  customer_name:  z.string().min(1, 'Customer name is required'),
  customer_phone: z.string().min(7, 'A valid phone number is required'),
  notes:          z.string().optional(),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(customerAuthOptions)
    if (!session) {
      return Response.json({ error: 'You must be logged in to book.' }, { status: 401 })
    }

    const payload = await request.json().catch(() => null)
    if (!payload) return Response.json({ error: 'Invalid request body.' }, { status: 400 })

    const parsed = bookingSchema.safeParse(payload)
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? 'Invalid fields.'
      return Response.json({ error: message }, { status: 400 })
    }

    const { service_type, slot_id, customer_name, customer_phone, notes } = parsed.data
    const supabase   = createServerSupabaseClient()
    const customerId = (session.user as { id: string }).id

    // Check slot availability BEFORE booking to prevent double-bookings
    const { data: slot } = await supabase
      .from('slots')
      .select('id, is_available, date, start_time')
      .eq('id', slot_id)
      .single()

    if (!slot) {
      return Response.json({ error: 'This slot does not exist.' }, { status: 404 })
    }

    if (!slot.is_available) {
      return Response.json({ error: 'This slot has already been booked. Please choose another.' }, { status: 409 })
    }

    // Use timestamp-based reference to avoid sequential-count race conditions
    const suffix           = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    const bookingReference = `LLX-${Date.now().toString().slice(-6)}-${suffix}`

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

    if (bookingError) {
      console.error('[bookings POST] insert error:', bookingError.message)
      return Response.json({ error: 'Failed to create booking. Please try again.' }, { status: 500 })
    }

    // Mark slot unavailable after successful booking
    await supabase.from('slots').update({ is_available: false }).eq('id', slot_id)

    // Fire-and-forget booking confirmation email
    sendEmail({
      to:        session.user.email!,
      subject:   'Booking Confirmed – Lawluxe Nails',
      emailType: emailType.BOOKING_CONFIRMATION,
      data:      {
        firstName: customer_name,
        service:   service_type.replace(/_/g, ' '),
        date:      `${slot.date} at ${slot.start_time}`,
      },
    }).catch((err: Error) => {
      console.error('[bookings POST] confirmation email error:', err?.message)
    })

    return Response.json({ bookingReference }, { status: 201 })
  } catch (err) {
    console.error('[bookings POST] unexpected error:', err)
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page  = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)))
  const from  = (page - 1) * limit
  const to    = from + limit - 1

  // Check for Admin session first
  let session = await getServerSession(adminAuthOptions)
  const isAdmin = !!(session && session.user.role === 'admin')

  if (!isAdmin) {
    session = await getServerSession(customerAuthOptions)
  }

  if (!session) return Response.json({ error: 'Unauthorised' }, { status: 401 })

  const supabase = createServerSupabaseClient()
  let query = supabase
    .from('bookings')
    .select('*, slots(date, start_time, end_time)', { count: 'exact' })

  if (!isAdmin) {
    const customerId = (session.user as { id: string }).id
    query = query.eq('customer_id', customerId)
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) return Response.json({ error: error.message }, { status: 500 })

  const pages = Math.ceil((count ?? 0) / limit)
  return Response.json({ data, meta: { total: count ?? 0, page, limit, pages } })
}
