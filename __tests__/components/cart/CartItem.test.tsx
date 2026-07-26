/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CartItem from '@/components/cart/CartItem'
import { useCartStore } from '@/store/cart'
import type { CartItem as ICartItem, Product } from '@/types'

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}))

const mockProduct: Product = {
  id:           'prod-1',
  name:         'Custom Press-On Set',
  slug:         'custom-press-on-set',
  description:  'Beautiful nails',
  category:     'press-on',
  base_price:   5000,
  images:       [],
  is_available: true,
  is_featured:  false,
  created_at:   '2024-01-01T00:00:00Z',
}

const mockItem: ICartItem = {
  product:         mockProduct,
  selectedOptions: { size: 'Medium', shape: 'Almond' },
  quantity:        2,
  unitPrice:       5500,
}

beforeEach(() => {
  useCartStore.getState().clearCart()
  useCartStore.getState().addItem(mockItem)
})

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CartItem', () => {
  it('renders the product name', () => {
    render(<CartItem item={mockItem} />)
    expect(screen.getByText('Custom Press-On Set')).toBeInTheDocument()
  })

  it('renders the current quantity', () => {
    render(<CartItem item={mockItem} />)
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('renders selected option labels', () => {
    render(<CartItem item={mockItem} />)
    expect(screen.getByText(/medium/i)).toBeInTheDocument()
    expect(screen.getByText(/almond/i)).toBeInTheDocument()
  })

  it('renders the formatted total price (unitPrice × quantity)', () => {
    render(<CartItem item={mockItem} />)
    // 5500 × 2 = 11000 kobo → formatPrice(11000) → ₦11,000
    expect(screen.getByText(/11[,.]?000/)).toBeInTheDocument()
  })

  it('calls updateQuantity with quantity + 1 when + is clicked', async () => {
    render(<CartItem item={mockItem} />)
    await userEvent.click(screen.getByLabelText('Increase quantity'))
    expect(useCartStore.getState().items[0].quantity).toBe(3)
  })

  it('calls updateQuantity with quantity - 1 when - is clicked', async () => {
    render(<CartItem item={mockItem} />)
    await userEvent.click(screen.getByLabelText('Decrease quantity'))
    expect(useCartStore.getState().items[0].quantity).toBe(1)
  })

  it('removes item when quantity decremented to 0', async () => {
    // Set quantity to 1 first
    useCartStore.getState().clearCart()
    useCartStore.getState().addItem({ ...mockItem, quantity: 1 })

    render(<CartItem item={{ ...mockItem, quantity: 1 }} />)
    await userEvent.click(screen.getByLabelText('Decrease quantity'))
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('removes item from store when trash icon is clicked', async () => {
    render(<CartItem item={mockItem} />)
    await userEvent.click(screen.getByLabelText('Remove item'))
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('shows placeholder emoji when product has no images', () => {
    render(<CartItem item={mockItem} />)
    // No image src provided — placeholder span renders
    expect(screen.getByText('💅')).toBeInTheDocument()
  })

  it('renders product image when available', () => {
    const itemWithImage: ICartItem = {
      ...mockItem,
      product: { ...mockProduct, images: ['https://example.com/nail.jpg'] },
    }
    render(<CartItem item={itemWithImage} />)
    const img = screen.getByRole('img', { name: 'Custom Press-On Set' })
    expect(img).toBeInTheDocument()
  })
})
