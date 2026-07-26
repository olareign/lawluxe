import { describe, it, expect, beforeEach } from 'vitest'
import { useCartStore } from '@/store/cart'
import type { CartItem, Product } from '@/types'

const mockProduct: Product = {
  id:           'prod-1',
  name:         'Custom Press-On Set',
  slug:         'custom-press-on-set',
  description:  'Beautiful custom nails',
  category:     'press-on',
  base_price:   5000,
  images:       [],
  is_available: true,
  is_featured:  false,
  created_at:   '2024-01-01T00:00:00Z',
}

const mockItem: CartItem = {
  product:         mockProduct,
  selectedOptions: { size: 'Medium', shape: 'Almond' },
  quantity:        1,
  unitPrice:       5500,
}

beforeEach(() => {
  useCartStore.getState().clearCart()
})

describe('Cart Store — addItem', () => {
  it('adds a new item to the cart', () => {
    useCartStore.getState().addItem(mockItem)
    expect(useCartStore.getState().items).toHaveLength(1)
  })

  it('increments quantity for duplicate item (same id + same options)', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().addItem(mockItem)
    const items = useCartStore.getState().items
    expect(items).toHaveLength(1)
    expect(items[0].quantity).toBe(2)
  })

  it('adds as separate item when options differ', () => {
    const differentOptions: CartItem = {
      ...mockItem,
      selectedOptions: { size: 'Large', shape: 'Stiletto' },
    }
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().addItem(differentOptions)
    expect(useCartStore.getState().items).toHaveLength(2)
  })

  it('adds item with specified quantity', () => {
    useCartStore.getState().addItem({ ...mockItem, quantity: 3 })
    expect(useCartStore.getState().items[0].quantity).toBe(3)
  })
})

describe('Cart Store — removeItem', () => {
  it('removes item by product id', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().removeItem('prod-1')
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('does nothing if product id not found', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().removeItem('non-existent')
    expect(useCartStore.getState().items).toHaveLength(1)
  })
})

describe('Cart Store — updateQuantity', () => {
  it('updates the quantity of an item', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().updateQuantity('prod-1', 5)
    expect(useCartStore.getState().items[0].quantity).toBe(5)
  })

  it('removes item when quantity set to 0', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().updateQuantity('prod-1', 0)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('removes item when quantity set to negative', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().updateQuantity('prod-1', -1)
    expect(useCartStore.getState().items).toHaveLength(0)
  })
})

describe('Cart Store — total', () => {
  it('returns 0 for empty cart', () => {
    expect(useCartStore.getState().total()).toBe(0)
  })

  it('calculates correct total for single item', () => {
    useCartStore.getState().addItem({ ...mockItem, unitPrice: 5500, quantity: 2 })
    expect(useCartStore.getState().total()).toBe(11000)
  })

  it('calculates correct total for multiple items', () => {
    const product2: Product = { ...mockProduct, id: 'prod-2' }
    useCartStore.getState().addItem({ ...mockItem, unitPrice: 5500, quantity: 1 })
    useCartStore.getState().addItem({ ...mockItem, product: product2, selectedOptions: {}, unitPrice: 3000, quantity: 2 })
    expect(useCartStore.getState().total()).toBe(11500)
  })
})

describe('Cart Store — itemCount', () => {
  it('returns 0 for empty cart', () => {
    expect(useCartStore.getState().itemCount()).toBe(0)
  })

  it('returns sum of quantities', () => {
    const product2: Product = { ...mockProduct, id: 'prod-2' }
    useCartStore.getState().addItem({ ...mockItem, quantity: 3 })
    useCartStore.getState().addItem({ ...mockItem, product: product2, selectedOptions: {}, quantity: 2 })
    expect(useCartStore.getState().itemCount()).toBe(5)
  })
})

describe('Cart Store — clearCart', () => {
  it('empties the cart', () => {
    useCartStore.getState().addItem(mockItem)
    useCartStore.getState().clearCart()
    expect(useCartStore.getState().items).toHaveLength(0)
    expect(useCartStore.getState().total()).toBe(0)
    expect(useCartStore.getState().itemCount()).toBe(0)
  })
})
