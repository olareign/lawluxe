/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WhatsAppButton from '@/components/cart/WhatsAppButton'
import type { CartItem, Product } from '@/types'

const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}))

const mockProduct: Product = {
  id:           '123e4567-e89b-12d3-a456-426614174000',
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

const items: CartItem[] = [
  { product: mockProduct, selectedOptions: {}, quantity: 1, unitPrice: 5000 },
]

const defaultProps = {
  items,
  totalPrice:    5000,
  customerName:  'Amara Johnson',
  customerPhone: '+2347042505062',
  disabled:      false,
  onSuccess:     vi.fn(),
}

const mockFetch = vi.fn()
global.fetch = mockFetch

beforeEach(() => {
  vi.clearAllMocks()
  window.open = vi.fn()
})

describe('WhatsAppButton', () => {
  it('places the order through /api/orders rather than writing to Supabase directly', async () => {
    mockFetch.mockResolvedValueOnce({
      ok:     true,
      status: 201,
      json:   async () => ({ order_number: 'ORD-123456-00001', total_price: 5000 }),
    })

    render(<WhatsAppButton {...defaultProps} />)
    await userEvent.click(screen.getByRole('button'))

    await waitFor(() => expect(mockFetch).toHaveBeenCalled())
    expect(mockFetch.mock.calls[0][0]).toBe('/api/orders')
    expect(mockFetch.mock.calls[0][1]).toMatchObject({ method: 'POST' })
  })

  it('redirects to login when the API says the user is unauthenticated', async () => {
    mockFetch.mockResolvedValueOnce({
      ok:     false,
      status: 401,
      json:   async () => ({ error: 'You must be logged in to place an order.' }),
    })

    render(<WhatsAppButton {...defaultProps} />)
    await userEvent.click(screen.getByRole('button'))

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/login?next=/cart'))
    expect(window.open).not.toHaveBeenCalled()
    expect(defaultProps.onSuccess).not.toHaveBeenCalled()
  })

  it('uses the server-returned order number and total in the WhatsApp message', async () => {
    mockFetch.mockResolvedValueOnce({
      ok:     true,
      status: 201,
      // Server recomputed a different total than the client sent
      json:   async () => ({ order_number: 'ORD-999999-00042', total_price: 7500 }),
    })

    render(<WhatsAppButton {...defaultProps} />)
    await userEvent.click(screen.getByRole('button'))

    await waitFor(() => expect(window.open).toHaveBeenCalled())
    const url = vi.mocked(window.open).mock.calls[0][0] as string
    const message = decodeURIComponent(url)
    expect(message).toContain('ORD-999999-00042')
    expect(message).toContain('7,500')
  })

  it('surfaces the API error message and does not clear the cart', async () => {
    mockFetch.mockResolvedValueOnce({
      ok:     false,
      status: 400,
      json:   async () => ({ error: '"Custom Press-On Set" is no longer available.' }),
    })

    render(<WhatsAppButton {...defaultProps} />)
    await userEvent.click(screen.getByRole('button'))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('no longer available')
    })
    expect(defaultProps.onSuccess).not.toHaveBeenCalled()
    expect(window.open).not.toHaveBeenCalled()
  })

  it('does not submit when disabled', async () => {
    render(<WhatsAppButton {...defaultProps} disabled />)
    await userEvent.click(screen.getByRole('button'))
    expect(mockFetch).not.toHaveBeenCalled()
  })
})
