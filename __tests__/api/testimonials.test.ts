import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, POST } from '@/app/api/testimonials/route'

const mockAdminSession = { user: { id: 'admin-1', email: 'admin@test.com', name: 'Admin', role: 'admin' } }

vi.mock('next-auth', () => ({ getServerSession: vi.fn() }))

const chain = {
  select: vi.fn().mockReturnThis(),
  order:  vi.fn().mockResolvedValue({ data: [], error: null }),
  insert: vi.fn().mockReturnThis(),
  single: vi.fn().mockResolvedValue({ data: null, error: null }),
}

const mockSupabase = { from: vi.fn(() => chain) }

vi.mock('@/lib/supabase-server', () => ({
  createServerSupabaseClient: () => mockSupabase,
}))

function makePost(body: Record<string, unknown>) {
  return new Request('http://localhost/api/testimonials', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
}

const validTestimonial = { customer_name: 'Ada O.', quote: 'Amazing nails, will book again!' }

beforeEach(() => {
  vi.clearAllMocks()
  mockSupabase.from.mockReturnValue(chain)
  chain.select.mockReturnThis()
  chain.order.mockResolvedValue({ data: [], error: null })
  chain.insert.mockReturnThis()
  chain.single.mockResolvedValue({ data: null, error: null })
})

describe('GET /api/testimonials', () => {
  it('returns testimonials without auth (public)', async () => {
    const res = await GET()
    expect(res.status).toBe(200)
  })
})

describe('POST /api/testimonials', () => {
  it('returns 401 when not admin', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(null)

    const res = await POST(makePost(validTestimonial))
    expect(res.status).toBe(401)
  })

  it('returns 400 for a payload missing required fields', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    const res = await POST(makePost({ customer_name: 'No quote' }))
    expect(res.status).toBe(400)
  })

  it('returns 400 for malformed JSON', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    const req = new Request('http://localhost/api/testimonials', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    'not json{{',
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('creates a testimonial for a valid admin payload', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    chain.single.mockResolvedValueOnce({ data: { id: 't-1', ...validTestimonial }, error: null })

    const res = await POST(makePost(validTestimonial))
    expect(res.status).toBe(201)
  })

  it('strips unknown fields before insert', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    chain.single.mockResolvedValueOnce({ data: { id: 't-1' }, error: null })

    await POST(makePost({ ...validTestimonial, is_admin: true, id: 'forged' }))
    const inserted = chain.insert.mock.calls[0][0]
    expect(inserted).not.toHaveProperty('is_admin')
    expect(inserted).not.toHaveProperty('id')
  })
})
