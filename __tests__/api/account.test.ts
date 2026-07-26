import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, PATCH, DELETE } from '@/app/api/account/route'

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockCustomerSession = {
  user: { id: 'cust-1', email: 'cust@test.com', name: 'Test User', role: 'customer' },
}

vi.mock('next-auth', () => ({ getServerSession: vi.fn() }))

const chain = {
  select:      vi.fn().mockReturnThis(),
  eq:          vi.fn().mockReturnThis(),
  update:      vi.fn().mockReturnThis(),
  delete:      vi.fn().mockReturnThis(),
  single:      vi.fn().mockResolvedValue({ data: null, error: null }),
  maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
}

const mockSupabase = { from: vi.fn(() => chain) }

vi.mock('@/lib/supabase-server', () => ({
  createServerSupabaseClient: () => mockSupabase,
}))

vi.mock('bcryptjs', () => ({
  default: {
    compare: vi.fn().mockResolvedValue(false),
    hash:    vi.fn().mockResolvedValue('new-hashed-pw'),
  },
}))

function makePatchRequest(body: Record<string, unknown>) {
  return new Request('http://localhost/api/account', {
    method:  'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  mockSupabase.from.mockReturnValue(chain)
  chain.select.mockReturnThis()
  chain.eq.mockReturnThis()
  chain.update.mockReturnThis()
  chain.delete.mockReturnThis()
})

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('GET /api/account', () => {
  it('returns 401 when not authenticated', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(null)

    const res = await GET()
    expect(res.status).toBe(401)
  })

  it('returns 200 with customer data for authenticated user', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    chain.single.mockResolvedValueOnce({
      data: {
        id:                     'cust-1',
        name:                   'Test User',
        email:                  'cust@test.com',
        email_verified:         true,
        notification_reminders: true,
        created_at:             '2024-01-01T00:00:00Z',
      },
      error: null,
    })

    const res = await GET()
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body).toHaveProperty('customer')
    expect(body.customer).toHaveProperty('email', 'cust@test.com')
  })

  it('returns 404 when customer not found', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    chain.single.mockResolvedValueOnce({ data: null, error: { message: 'not found' } })

    const res = await GET()
    expect(res.status).toBe(404)
  })
})

describe('PATCH /api/account', () => {
  it('returns 401 when not authenticated', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(null)

    const res = await PATCH(makePatchRequest({ name: 'New Name' }))
    expect(res.status).toBe(401)
  })

  it('returns 400 for empty body', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    const req = new Request('http://localhost/api/account', {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    'not-json',
    })
    const res = await PATCH(req)
    expect(res.status).toBe(400)
  })

  it('returns 400 when name is empty string', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    const res = await PATCH(makePatchRequest({ name: '   ' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.field).toBe('name')
  })

  it('returns 400 when nothing to update', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    const res = await PATCH(makePatchRequest({}))
    expect(res.status).toBe(400)
  })

  it('returns 200 on successful name update', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    chain.eq.mockResolvedValueOnce({ error: null }) // update result

    const res = await PATCH(makePatchRequest({ name: 'Updated Name' }))
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.ok).toBe(true)
  })

  it('returns 400 when current_password not provided with new_password', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    const res = await PATCH(makePatchRequest({ new_password: 'newpassword123' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.field).toBe('current_password')
  })

  it('returns 400 when new password is too short', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    const res = await PATCH(makePatchRequest({ current_password: 'old', new_password: 'short' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.field).toBe('new_password')
  })

  it('returns 400 when current password is wrong', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    chain.single.mockResolvedValueOnce({
      data: { password_hash: 'existing-hash' },
      error: null,
    })
    const bcrypt = await import('bcryptjs')
    vi.mocked(bcrypt.default.compare as (d: string, h: string) => Promise<boolean>).mockResolvedValueOnce(false) // wrong current password

    const res = await PATCH(makePatchRequest({ current_password: 'wrongpassword', new_password: 'newpassword123' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.field).toBe('current_password')
  })

  it('returns 400 when new password is the same as current', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    chain.single.mockResolvedValueOnce({
      data: { password_hash: 'existing-hash' },
      error: null,
    })
    const bcrypt = await import('bcryptjs')
    const compareMock = vi.mocked(bcrypt.default.compare as (d: string, h: string) => Promise<boolean>)
    // First compare (current password check) → true; second compare (same password check) → true
    compareMock
      .mockResolvedValueOnce(true)  // current password correct
      .mockResolvedValueOnce(true)  // new password same as current

    const res = await PATCH(makePatchRequest({ current_password: 'password123', new_password: 'password123' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.field).toBe('new_password')
  })
})

describe('DELETE /api/account', () => {
  it('returns 401 when not authenticated', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(null)

    const res = await DELETE()
    expect(res.status).toBe(401)
  })

  it('returns 200 on successful account deletion', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    chain.eq.mockResolvedValueOnce({ error: null })

    const res = await DELETE()
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.ok).toBe(true)
  })

  it('returns 500 on delete error', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockCustomerSession)

    chain.eq.mockResolvedValueOnce({ error: { message: 'delete failed' } })

    const res = await DELETE()
    expect(res.status).toBe(500)
  })
})
