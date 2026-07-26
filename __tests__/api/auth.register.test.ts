import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/register/route'

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockSupabaseChain = {
  select:    vi.fn().mockReturnThis(),
  eq:        vi.fn().mockReturnThis(),
  maybeSingle: vi.fn(),
  insert:    vi.fn().mockReturnThis(),
  single:    vi.fn(),
  from:      vi.fn().mockReturnThis(),
}

const mockSupabase = { from: vi.fn(() => mockSupabaseChain) }

vi.mock('@/lib/supabase-server', () => ({
  createServerSupabaseClient: () => mockSupabase,
}))

vi.mock('@/lib/email', () => ({
  sendEmail: vi.fn().mockResolvedValue({ id: 'email-123' }),
}))

vi.mock('bcryptjs', () => ({
  default: { hash: vi.fn().mockResolvedValue('hashed-password') },
}))

vi.mock('crypto', () => ({
  default: { randomBytes: vi.fn(() => ({ toString: () => 'mock-token-hex' })) },
}))

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makeRequest(body: Record<string, unknown>) {
  return new Request('http://localhost/api/register', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  mockSupabase.from.mockReturnValue(mockSupabaseChain)
  mockSupabaseChain.select.mockReturnThis()
  mockSupabaseChain.eq.mockReturnThis()
  mockSupabaseChain.insert.mockReturnThis()
})

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('POST /api/register', () => {
  it('returns 400 when name is missing', async () => {
    const res = await POST(makeRequest({ email: 'test@example.com', password: 'password123' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.field).toBe('name')
  })

  it('returns 400 for invalid email', async () => {
    const res = await POST(makeRequest({ name: 'Test', email: 'notanemail', password: 'password123' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.field).toBe('email')
  })

  it('returns 400 for short password', async () => {
    const res = await POST(makeRequest({ name: 'Test', email: 'test@example.com', password: 'short' }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.field).toBe('password')
  })

  it('returns 409 when email already exists', async () => {
    mockSupabaseChain.maybeSingle.mockResolvedValueOnce({ data: { id: 'existing-id' }, error: null })

    const res = await POST(makeRequest({ name: 'Test', email: 'existing@example.com', password: 'password123' }))
    expect(res.status).toBe(409)
    const data = await res.json()
    expect(data.field).toBe('email')
  })

  it('returns 201 on successful registration', async () => {
    // First call: check duplicate → no existing user
    mockSupabaseChain.maybeSingle.mockResolvedValueOnce({ data: null, error: null })
    // Second call: insert customer → success
    mockSupabaseChain.single.mockResolvedValueOnce({ data: { id: 'new-customer-id' }, error: null })
    // Third call: insert token → success
    mockSupabaseChain.single.mockResolvedValueOnce({ data: null, error: null })

    const res = await POST(makeRequest({ name: 'Test User', email: 'new@example.com', password: 'password123' }))
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.ok).toBe(true)
  })

  it('returns 400 for invalid JSON body', async () => {
    const req = new Request('http://localhost/api/register', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    'not-json',
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
