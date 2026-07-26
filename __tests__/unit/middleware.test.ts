import { describe, it, expect, vi, beforeEach } from 'vitest'
import { middleware } from '@/middleware'
import { NextRequest } from 'next/server'

vi.mock('next-auth/jwt', () => ({ getToken: vi.fn() }))

import { getToken } from 'next-auth/jwt'

function makeRequest(path: string) {
  return new NextRequest(new URL(`http://localhost${path}`))
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('middleware — admin routes', () => {
  it('redirects to /admin/login when there is no admin token', async () => {
    vi.mocked(getToken).mockResolvedValue(null)

    const res = await middleware(makeRequest('/admin/orders'))
    expect(res.status).toBe(307)
    const location = new URL(res.headers.get('location')!)
    expect(location.pathname).toBe('/admin/login')
    expect(location.searchParams.get('callbackUrl')).toBe('/admin/orders')
  })

  it('redirects when the token exists but the role is not admin', async () => {
    vi.mocked(getToken).mockResolvedValue({ id: 'x', role: 'customer' } as never)

    const res = await middleware(makeRequest('/admin'))
    expect(res.status).toBe(307)
    expect(new URL(res.headers.get('location')!).pathname).toBe('/admin/login')
  })

  it('passes through with a valid admin token', async () => {
    vi.mocked(getToken).mockResolvedValue({ id: 'x', role: 'admin' } as never)

    const res = await middleware(makeRequest('/admin/products'))
    expect(res.headers.get('location')).toBeNull()
  })

  it('reads the admin cookie, not the customer cookie, for /admin', async () => {
    vi.mocked(getToken).mockResolvedValue({ id: 'x', role: 'admin' } as never)

    await middleware(makeRequest('/admin'))
    expect(vi.mocked(getToken).mock.calls[0][0]).toMatchObject({
      cookieName: 'lawluxe-admin-session',
    })
  })
})

describe('middleware — customer-only routes', () => {
  it.each(['/booking', '/account'])('redirects %s to /login without a customer token', async (path) => {
    vi.mocked(getToken).mockResolvedValue(null)

    const res = await middleware(makeRequest(path))
    expect(res.status).toBe(307)
    const location = new URL(res.headers.get('location')!)
    expect(location.pathname).toBe('/login')
    expect(location.searchParams.get('next')).toBe(path)
  })

  it('passes through with a customer token', async () => {
    vi.mocked(getToken).mockResolvedValue({ id: 'c1', role: 'customer' } as never)

    const res = await middleware(makeRequest('/account'))
    expect(res.headers.get('location')).toBeNull()
  })

  it('reads the customer cookie for customer-only paths', async () => {
    vi.mocked(getToken).mockResolvedValue({ id: 'c1', role: 'customer' } as never)

    await middleware(makeRequest('/booking'))
    expect(vi.mocked(getToken).mock.calls[0][0]).toMatchObject({
      cookieName: 'lawluxe-customer-session',
    })
  })
})

describe('middleware — error handling', () => {
  it('redirects to the appropriate login page when token verification throws', async () => {
    vi.mocked(getToken).mockRejectedValue(new Error('bad secret'))

    const adminRes = await middleware(makeRequest('/admin/orders'))
    expect(new URL(adminRes.headers.get('location')!).pathname).toBe('/admin/login')

    vi.mocked(getToken).mockRejectedValue(new Error('bad secret'))
    const customerRes = await middleware(makeRequest('/account'))
    expect(new URL(customerRes.headers.get('location')!).pathname).toBe('/login')
  })
})
