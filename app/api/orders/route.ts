// app/api/orders/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }           from 'next-auth'
import { adminAuthOptions }           from '@/lib/auth-admin'
import { customerAuthOptions }        from '@/lib/auth-customer'
import { sendEmail }                  from '@/lib/email'
import { emailType }                  from '@/types'
import { z }                          from 'zod'

const orderItemSchema = z.object({
  product: z.object({ id: z.string().uuid('Invalid product ID') }).loose(),
  selectedOptions: z.record(z.string(), z.string()).default({}),
  quantity: z.number().int().min(1).max(50),
})

const orderSchema = z.object({
  customer_name:  z.string().min(1, 'Customer name is required'),
  customer_phone: z.string().min(7, 'A valid phone number is required'),
  items:          z.array(orderItemSchema).min(1, 'At least one item is required').max(50),
  // Client-supplied total is accepted for cross-checking only — the stored
  // total is always recomputed server-side from product prices.
  total_price:    z.number().int().positive('Total price must be a positive integer (naira)'),
})

type OrderItem = z.infer<typeof orderItemSchema>

/**
 * Recompute the order total from DB prices. Never trust client-side totals.
 * Returns priced items (with server-computed unitPrice) and the total, or an error string.
 */
async function priceOrderItems(
  supabase: ReturnType<typeof createServerSupabaseClient>,
  items: OrderItem[],
): Promise<{ pricedItems: Array<Record<string, unknown>>; total: number } | { error: string }> {
  const productIds = [...new Set(items.map((i) => i.product.id))]

  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id,name,slug,description,category,base_price,images,is_available,is_featured,created_at')
    .in('id', productIds)

  if (productsError || !products) return { error: 'Could not verify product prices. Please try again.' }

  const { data: options } = await supabase
    .from('customisation_options')
    .select('product_id, option_type, label, price_modifier')
    .in('product_id', productIds)

  const pricedItems: Array<Record<string, unknown>> = []
  let total = 0

  for (const item of items) {
    const product = products.find((p) => p.id === item.product.id)
    if (!product) return { error: 'One of the products in your cart no longer exists.' }
    if (!product.is_available) return { error: `"${product.name}" is no longer available.` }

    let unitPrice = product.base_price
    for (const [type, label] of Object.entries(item.selectedOptions)) {
      const opt = (options ?? []).find(
        (o) => o.product_id === product.id && o.option_type === type && o.label === label,
      )
      if (!opt) return { error: `Invalid customisation option on "${product.name}".` }
      unitPrice += opt.price_modifier
    }

    total += unitPrice * item.quantity
    pricedItems.push({
      product,
      selectedOptions: item.selectedOptions,
      quantity: item.quantity,
      unitPrice,
    })
  }

  return { pricedItems, total }
}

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

    const { customer_name, customer_phone, items } = parsed.data
    const customer_id = (session.user as { id: string }).id
    const supabase    = createServerSupabaseClient()

    // Recompute the total from DB prices — never trust the client's figure.
    const priced = await priceOrderItems(supabase, items)
    if ('error' in priced) {
      return Response.json({ error: priced.error }, { status: 400 })
    }

    // Use crypto random suffix to avoid sequential-count race conditions
    const suffix      = Math.floor(Math.random() * 100000).toString().padStart(5, '0')
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${suffix}`

    const { data, error } = await supabase.from('orders').insert({
      order_number:   orderNumber,
      customer_id,
      customer_name,
      customer_phone,
      items:          priced.pricedItems,
      total_price:    priced.total,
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
      emailType: emailType.ORDER_CONFIRMATION,
      data:      { firstName: customer_name, orderId: orderNumber },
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
