import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/slots/route'

const mockAdminSession = { user: { id: 'admin-1', email: 'admin@test.com', name: 'Admin', role: 'admin' } }

vi.mock('next-auth', () => ({ getServerSession: vi.fn() }))

const chain = {
  select: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  single: vi.fn().mockResolvedValue({ data: null, error: null }),
}

const mockSupabase = { from: vi.fn(() => chain) }

vi.mock('@/lib/supabase-server', () => ({
  createServerSupabaseClient: () => mockSupabase,
}))

function makePost(body: unknown) {
  return new Request('http://localhost/api/slots', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
}

const validSlot = { date: '2026-08-01', start_time: '10:00', end_time: '11:00' }

beforeEach(() => {
  vi.clearAllMocks()
  mockSupabase.from.mockReturnValue(chain)
  chain.select.mockReturnThis()
  chain.insert.mockReturnThis()
  chain.single.mockResolvedValue({ data: validSlot, error: null })
})

describe('POST /api/slots', () => {
  it('returns 401 when not admin', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(null)

    const res = await POST(makePost(validSlot))
    expect(res.status).toBe(401)
  })

  it('accepts a single valid slot', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    const res = await POST(makePost(validSlot))
    expect(res.status).toBe(201)
  })

  it('accepts a bulk array of slots without calling .single()', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    const bulk = [validSlot, { ...validSlot, start_time: '11:00', end_time: '12:00' }]
    // For a bulk insert the route awaits .select() directly (no .single())
    chain.select.mockResolvedValueOnce({ data: bulk, error: null })

    const res = await POST(makePost(bulk))
    expect(res.status).toBe(201)
    expect(chain.single).not.toHaveBeenCalled()
    expect(await res.json()).toHaveLength(2)
  })

  it('rejects a slot with a malformed date', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    const res = await POST(makePost({ ...validSlot, date: '01/08/2026' }))
    expect(res.status).toBe(400)
  })

  it('rejects a slot with a malformed time', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    const res = await POST(makePost({ ...validSlot, start_time: '10am' }))
    expect(res.status).toBe(400)
  })
})
