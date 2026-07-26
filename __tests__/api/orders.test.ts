import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, POST } from '@/app/api/orders/route'

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockAdminSession    = { user: { id: 'admin-1', email: 'admin@test.com', name: 'Admin',    role: 'admin'    } }
const mockCustomerSession = { user: { id: 'cust-1',  email: 'cust@test.com',  name: 'Customer', role: 'customer' } }

vi.mock('next-auth', () => ({ getServerSession: vi.fn() }))
vi.mock('@/lib/email',  () => ({ sendEmail: vi.fn().mockResolvedValue({ id: 'email-1' }) }))

const chain = {
  select:      vi.fn().mockReturnThis(),
  eq:          vi.fn().mockReturnThis(),
  in:          vi.fn().mockResolvedValue({ data: [], error: null }),
  order:       vi.fn().mockReturnThis(),
  range:       vi.fn().mockReturnThis(),
  insert:      vi.fn().mockReturnThis(),
  single:      vi.fn().mockResolvedValue({ data: null, error: null }),
}

const mockSupabase = { from: vi.fn(() => chain) }

vi.mock('@/lib/supabase-server', () => ({
  createServerSupabaseClient: () => mockSupabase,
}))

const productId = '123e4567-e89b-12d3-a456-426614174000'

const validOrder = {
  customer_name:  'Amara Johnson',
  customer_phone: '+2347042505062',
  items:          [{ product: { id: productId }, selectedOptions: {}, quantity: 1, unitPrice: 5000 }],
  total_price:    5000,
}

const dbProduct = {
  id:           productId,
  name:         'Custom Press-On Set',
  slug:         'custom-press-on-set',
  description:  null,
  category:     'press-on',
  base_price:   5000,
  images:       [],
  is_available: true,
  is_featured:  false,
  created_at:   '2026-01-01T00:00:00Z',
}

beforeEach(() => {
  vi.clearAllMocks()
  mockSupabase.from.mockReturnValue(chain)
  chain.select.mockReturnThis()
  chain.eq.mockReturnThis()
  chain.in.mockResolvedValue({ data: [], error: null })
  chain.order.mockReturnThis()
  chain.range.mockReturnThis()
  chain.insert.mockReturnThis()
})

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('GET /api/orders', () => {
  it('returns 401 when not admin', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(null)

    const req = new Request('http://localhost/api/orders')
    const res = await GET(req)
    expect(res.status).toBe(401)
  })

  it('returns 401 for customer session (admin-only endpoint)', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    const req = new Request('http://localhost/api/orders')
    const res = await GET(req)
    expect(res.status).toBe(401)
  })

  it('returns 200 with meta for admin session', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    chain.range.mockResolvedValueOnce({ data: [], error: null, count: 0 })

    const req = new Request('http://localhost/api/orders?page=1&limit=10')
    const res = await GET(req)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data).toHaveProperty('meta')
    expect(data.meta).toHaveProperty('total')
    expect(data.meta).toHaveProperty('page')
  })
})

describe('POST /api/orders', () => {
  it('returns 401 when not authenticated', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(null)

    const req = new Request('http://localhost/api/orders', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(validOrder),
    })
    const res = await POST(req)
    expect(res.status).toBe(401)
  })

  it('returns 400 for missing required fields', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    const req = new Request('http://localhost/api/orders', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ customer_name: 'Test' }), // missing fields
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 400 for non-integer total_price', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    const req = new Request('http://localhost/api/orders', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ ...validOrder, total_price: 50.50 }), // float not allowed
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 400 for negative total_price', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    const req = new Request('http://localhost/api/orders', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ ...validOrder, total_price: -100 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 201 on successful order creation with server-computed total', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    // First .in() call fetches products, second fetches customisation options
    chain.in
      .mockResolvedValueOnce({ data: [dbProduct], error: null })
      .mockResolvedValueOnce({ data: [], error: null })
    chain.single.mockResolvedValueOnce({
      data: { id: 'order-1', order_number: 'ORD-123', status: 'pending' },
      error: null,
    })

    const req = new Request('http://localhost/api/orders', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(validOrder),
    })
    const res = await POST(req)
    expect(res.status).toBe(201)

    // The stored total must come from DB prices, not the client payload
    const inserted = chain.insert.mock.calls[0][0]
    expect(inserted.total_price).toBe(dbProduct.base_price)
  })

  it('ignores an inflated client total and stores the DB-computed price', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    chain.in
      .mockResolvedValueOnce({ data: [dbProduct], error: null })
      .mockResolvedValueOnce({ data: [], error: null })
    chain.single.mockResolvedValueOnce({
      data: { id: 'order-2', order_number: 'ORD-124', status: 'pending' },
      error: null,
    })

    const req = new Request('http://localhost/api/orders', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ ...validOrder, total_price: 1 }), // client lies
    })
    const res = await POST(req)
    expect(res.status).toBe(201)
    expect(chain.insert.mock.calls[0][0].total_price).toBe(dbProduct.base_price)
  })

  it('rejects an order containing an unavailable product', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    chain.in
      .mockResolvedValueOnce({ data: [{ ...dbProduct, is_available: false }], error: null })
      .mockResolvedValueOnce({ data: [], error: null })

    const req = new Request('http://localhost/api/orders', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(validOrder),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
