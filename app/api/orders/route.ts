// app/api/orders/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }           from 'next-auth'
import { adminAuthOptions }           from '@/lib/auth-admin'
import { customerAuthOptions }        from '@/lib/auth-customer'
import { sendEmail }                  from '@/lib/email'
import { emailType }                  from '@/types'
import { z }                          from 'zod'

const orderSchema = z.object({
  customer_name:  z.string().min(1, 'Customer name is required'),
  customer_phone: z.string().min(7, 'A valid phone number is required'),
  items:          z.array(z.unknown()).min(1, 'At least one item is required'),
  total_price:    z.number().int().positive('Total price must be a positive integer (kobo)'),
})

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const page  = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)))
  const from  = (page - 1) * limit
  const to    = from + limit - 1

  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const supabase = createServerSupabaseClient()
  const { data, error, count } = await supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) return Response.json({ error: error.message }, { status: 500 })

  const pages = Math.ceil((count ?? 0) / limit)
  return Response.json({ data, meta: { total: count ?? 0, page, limit, pages } })
}

export async function POST(req: Request) {
  try {
    // Require an authenticated customer
    const session = await getServerSession(customerAuthOptions)
    if (!session) {
      return Response.json({ error: 'You must be logged in to place an order.' }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    if (!body) return Response.json({ error: 'Invalid request body.' }, { status: 400 })

    const parsed = orderSchema.safeParse(body)
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? 'Invalid fields.'
      return Response.json({ error: message }, { status: 400 })
    }

    const { customer_name, customer_phone, items, total_price } = parsed.data
    const customer_id = (session.user as { id: string }).id
    const supabase    = createServerSupabaseClient()

    // Use crypto random suffix to avoid sequential-count race conditions
    const suffix      = Math.floor(Math.random() * 100000).toString().padStart(5, '0')
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${suffix}`

    const { data, error } = await supabase.from('orders').insert({
      order_number:   orderNumber,
      customer_id,
      customer_name,
      customer_phone,
      items,
      total_price,
      status:         'pending',
    }).select().single()

    if (error) {
      console.error('[orders POST] insert error:', error.message)
      return Response.json({ error: 'Failed to place order. Please try again.' }, { status: 500 })
    }

    // Fire-and-forget order confirmation email
    sendEmail({
      to:        session.user.email!,
      subject:   'Order Received – Lawluxe Nails',
      emailType: emailType.WELCOME, // TODO: replace with ORDER_CONFIRMATION when type is added
      data:      { firstName: customer_name, orderNumber },
    }).catch((err: Error) => {
      console.error('[orders POST] confirmation email error:', err?.message)
    })

    return Response.json(data, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[orders POST] unexpected error:', message)
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
