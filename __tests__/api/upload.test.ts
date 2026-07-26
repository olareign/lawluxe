import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/upload/route'

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockAdminSession = {
  user: { id: 'admin-1', email: 'admin@test.com', name: 'Admin', role: 'admin' },
}

vi.mock('next-auth', () => ({ getServerSession: vi.fn() }))

// Prevent the module-level env var check in supabase-server from throwing
vi.mock('@/lib/supabase-server', () => ({
  createServerSupabaseClient: vi.fn(),
}))

vi.mock('@/lib/cloudinary', () => ({
  getSignedUploadParams: vi.fn(() => ({
    timestamp:  1234567890,
    signature:  'mock-sig',
    api_key:    'mock-key',
    cloud_name: 'mock-cloud',
    folder:     'lawluxe/products',
  })),
}))

beforeEach(() => {
  vi.clearAllMocks()
})

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('GET /api/upload', () => {
  it('returns 401 when not authenticated', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(null)

    const res = await GET()
    expect(res.status).toBe(401)
  })

  it('returns 401 for non-admin session', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: 'cust-1', email: 'cust@test.com', name: 'Customer', role: 'customer' },
    })

    const res = await GET()
    expect(res.status).toBe(401)
  })

  it('returns 200 with signed params for admin', async () => {
    const { getServerSession } = await import('next-auth')
    vi.mocked(getServerSession).mockResolvedValue(mockAdminSession)

    const res = await GET()
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data).toHaveProperty('signature')
    expect(data).toHaveProperty('timestamp')
    expect(data).toHaveProperty('api_key')
    expect(data).not.toHaveProperty('api_secret') // secret must never be returned
  })
})
