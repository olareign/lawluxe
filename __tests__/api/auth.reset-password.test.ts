import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/reset-password/route'

// ─── Mocks ────────────────────────────────────────────────────────────────────

const buildChain = (overrides: Record<string, unknown> = {}) => ({
  select:      vi.fn().mockReturnThis(),
  eq:          vi.fn().mockReturnThis(),
  is:          vi.fn().mockReturnThis(),
  update:      vi.fn().mockReturnThis(),
  maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
  single:      vi.fn().mockResolvedValue({ data: null, error: null }),
  ...overrides,
})

let chain = buildChain()
const mockSupabase = { from: vi.fn(() => chain) }

vi.mock('@/lib/supabase-server', () => ({
  createServerSupabaseClient: () => mockSupabase,
}))

vi.mock('bcryptjs', () => ({
  default: {
    compare: vi.fn().mockResolvedValue(false),
    hash:    vi.fn().mockResolvedValue('new-hashed-password'),
  },
}))

function makeRequest(body: Record<string, unknown>) {
  return new Request('http://localhost/api/reset-password', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  chain = buildChain()
  mockSupabase.from.mockReturnValue(chain)
})

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('POST /api/reset-password', () => {
  it('returns 400 for missing fields', async () => {
    const res = await POST(makeRequest({}))
    expect(res.status).toBe(400)
  })

  it('returns 400 for short password', async () => {
    const res = await POST(makeRequest({ token: 'some-token', password: 'short' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.field).toBe('password')
  })

  it('returns 400 with INVALID code when token not found', async () => {
    chain.maybeSingle.mockResolvedValue({ data: null, error: null })

    const res = await POST(makeRequest({ token: 'bad-token', password: 'newpassword123' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe('INVALID')
  })

  it('returns 400 with USED code when token already used', async () => {
    chain.maybeSingle
      .mockResolvedValueOnce({
        data: {
          id:          'token-id',
          customer_id: 'cust-id',
          expires_at:  new Date(Date.now() + 60_000).toISOString(),
          used_at:     '2024-01-01T00:00:00Z', // already used
        },
        error: null,
      })

    const res = await POST(makeRequest({ token: 'used-token', password: 'newpassword123' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe('USED')
  })

  it('returns 400 with EXPIRED code when token has expired', async () => {
    chain.maybeSingle
      .mockResolvedValueOnce({
        data: {
          id:          'token-id',
          customer_id: 'cust-id',
          expires_at:  new Date(Date.now() - 60_000).toISOString(), // past
          used_at:     null,
        },
        error: null,
      })

    const res = await POST(makeRequest({ token: 'expired-token', password: 'newpassword123' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe('EXPIRED')
  })

  it('returns 400 when new password is the same as current', async () => {
    const bcrypt = await import('bcryptjs')
    vi.mocked(bcrypt.default.compare as (d: string, h: string) => Promise<boolean>).mockResolvedValueOnce(true) // same password

    chain.maybeSingle
      .mockResolvedValueOnce({
        data: {
          id:          'token-id',
          customer_id: 'cust-id',
          expires_at:  new Date(Date.now() + 60_000).toISOString(),
          used_at:     null,
        },
        error: null,
      })
      .mockResolvedValueOnce({ data: null, error: null }) // customer fetch

    chain.single.mockResolvedValueOnce({
      data:  { password_hash: 'existing-hash' },
      error: null,
    })

    const res = await POST(makeRequest({ token: 'valid-token', password: 'samepassword' }))
    expect(res.status).toBe(400)
  })
})
