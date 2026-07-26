import { describe, it, expect, vi, beforeEach } from 'vitest'
import { isLoginRateLimited, recordFailedLogin, clearLoginAttempts } from '@/lib/rate-limit'

const chain = {
  select: vi.fn().mockReturnThis(),
  eq:     vi.fn().mockReturnThis(),
  gte:    vi.fn().mockResolvedValue({ count: 0, error: null }),
  insert: vi.fn().mockResolvedValue({ error: null }),
  delete: vi.fn().mockReturnThis(),
}

const mockSupabase = { from: vi.fn(() => chain) }

vi.mock('@/lib/supabase-server', () => ({
  createServerSupabaseClient: () => mockSupabase,
}))

beforeEach(() => {
  vi.clearAllMocks()
  mockSupabase.from.mockReturnValue(chain)
  chain.select.mockReturnThis()
  chain.eq.mockReturnThis()
  chain.gte.mockResolvedValue({ count: 0, error: null })
  chain.insert.mockResolvedValue({ error: null })
  chain.delete.mockReturnThis()
})

describe('isLoginRateLimited', () => {
  it('is not limited below the threshold', async () => {
    chain.gte.mockResolvedValue({ count: 4, error: null })
    expect(await isLoginRateLimited('admin:a@b.com')).toBe(false)
  })

  it('is limited at the threshold of 5 attempts', async () => {
    chain.gte.mockResolvedValue({ count: 5, error: null })
    expect(await isLoginRateLimited('admin:a@b.com')).toBe(true)
  })

  it('fails open when the DB errors (e.g. missing table)', async () => {
    chain.gte.mockResolvedValue({ count: null, error: { message: 'relation does not exist' } })
    expect(await isLoginRateLimited('admin:a@b.com')).toBe(false)
  })

  it('fails open when the client throws', async () => {
    mockSupabase.from.mockImplementation(() => { throw new Error('connection refused') })
    expect(await isLoginRateLimited('admin:a@b.com')).toBe(false)
  })
})

describe('recordFailedLogin / clearLoginAttempts', () => {
  it('records an attempt for the identifier', async () => {
    await recordFailedLogin('customer:x@y.com')
    expect(chain.insert).toHaveBeenCalledWith({ identifier: 'customer:x@y.com' })
  })

  it('clears attempts for the identifier', async () => {
    // .delete().eq() — eq is the terminal call here
    chain.eq.mockResolvedValueOnce({ error: null })
    await clearLoginAttempts('customer:x@y.com')
    expect(chain.delete).toHaveBeenCalled()
    expect(chain.eq).toHaveBeenCalledWith('identifier', 'customer:x@y.com')
  })

  it('never throws even if the DB errors', async () => {
    chain.insert.mockResolvedValue({ error: { message: 'nope' } })
    await expect(recordFailedLogin('a')).resolves.toBeUndefined()
  })
})
