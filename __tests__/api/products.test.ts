import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, POST } from '@/app/api/products/route'

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockAdminSession = { user: { id: 'admin-1', email: 'admin@test.com', name: 'Admin', role: 'admin' } }

vi.mock('next-auth', () => ({ getServerSession: vi.fn() }))

const chain = {
  select:  vi.fn().mockReturnThis(),
  order:   vi.fn().mockReturnThis(),
  insert:  vi.fn().mockReturnThis(),
  single:  vi.fn().mockResolvedValue({ data: null, error: null }),
}

const mockSupabase = { from: vi.fn(() => chain) }

vi.mock('@/lib/supabase-server', () => ({
  createServerSupabaseClient: () => mockSupabase,
}))

beforeEach(() => {
  vi.clearAllMocks()
  mockSupabase.from.mockReturnValue(chain)
  chain.select.mockReturnThis()
  chain.order.mockReturnThis()
  chain.insert.mockReturnThis()
})

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('GET /api/products', () => {
  it('returns 200 with product list (public, no auth required)', async () => {
    chain.order.mockResolvedValueOnce({ data: [], error: null })

    const res = await GET()
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(Array.isArray(data)).toBe(true)
  })

  it('returns 500 on database error', async () => {
    chain.order.mockResolvedValueOnce({ data: null, error: { message: 'db error' } })

    const res = await GET()
    expect(res.status).toBe(500)
  })

  it('does not select cost_price (explicit field list used)', async () => {
    // Verify the query uses the explicit column list rather than select('*')
    // We check this by confirming select is called with a string that excludes cost_price
    chain.order.mockResolvedValueOnce({ data: [], error: null })

    await GET()

    const selectArg: string = chain.select.mock.calls[0]?.[0] ?? ''
    expect(selectArg).not.toContain('cost_price')
    expect(selectArg).toContain('id')
    expect(selectArg).toContain('name')
    expect(selectArg).toContain('base_price')
  })
})

describe('POST /api/products', () => {
  it('returns 401 when no session', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(null)

    const req = new Request('http://localhost/api/products', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name: 'New Product', slug: 'new-product', category: 'press-on', base_price: 5000 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(401)
  })

  it('returns 201 with created product for admin', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    chain.single.mockResolvedValueOnce({
      data:  { id: 'prod-1', name: 'New Product', base_price: 5000 },
      error: null,
    })

    const req = new Request('http://localhost/api/products', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name: 'New Product', slug: 'new-product', category: 'press-on', base_price: 5000 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data).toHaveProperty('id', 'prod-1')
  })

  it('returns 400 for a payload missing required fields', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    const req = new Request('http://localhost/api/products', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name: 'No slug or category' }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('strips unknown fields before insert (mass-assignment protection)', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    chain.single.mockResolvedValueOnce({ data: { id: 'prod-1' }, error: null })

    const req = new Request('http://localhost/api/products', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        name: 'New Product', slug: 'new-product', category: 'press-on', base_price: 5000,
        cost_price: 1, role: 'superadmin', // fields that must never reach the DB
      }),
    })
    const res = await POST(req)
    expect(res.status).toBe(201)
    const inserted = chain.insert.mock.calls[0][0]
    expect(inserted).not.toHaveProperty('cost_price')
    expect(inserted).not.toHaveProperty('role')
  })

  it('returns 500 on insert error', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    chain.single.mockResolvedValueOnce({ data: null, error: { message: 'insert failed' } })

    const req = new Request('http://localhost/api/products', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name: 'New Product', slug: 'new-product', category: 'press-on', base_price: 5000 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(500)
  })
})
