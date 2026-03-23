// app/(public)/cart/page.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingBag, ArrowLeft } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import CartItem        from '@/components/cart/CartItem'
import WhatsAppButton  from '@/components/cart/WhatsAppButton'
import Input           from '@/components/ui/Input'
import { formatPrice } from '@/lib/utils'

export default function CartPage() {
  const { items, total, clearCart } = useCartStore()
  const [mounted,       setMounted]       = useState(false)
  const [customerName,  setCustomerName]  = useState('')
  const [customerPhone, setCustomerPhone] = useState('')

  useEffect(() => { setMounted(true) }, [])

  if (!mounted) return <div className="min-h-screen bg-brand-cream" />

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-20 h-20 rounded-full bg-brand-gold/10 flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-brand-gold" />
        </div>
        <h1 className="font-display text-2xl font-medium text-brand-navy mb-2">Your cart is empty</h1>
        <p className="font-body text-sm text-gray-500 mb-8">Add some luxe nails to your collection.</p>
        <Link href="/shop" className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]">
          Go to Shop
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-brand-navy transition-colors mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Shop
          </Link>
          <h1 className="font-display text-3xl font-semibold text-brand-navy">Shopping Cart</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 items-start">

          {/* List */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6">
              {items.map((item, i) => (
                <CartItem key={`${item.product.id}-${i}`} item={item} />
              ))}
            </div>
          </div>

          {/* Checkout Info */}
          <div className="lg:sticky lg:top-24 space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 sm:p-8">
              <h2 className="font-display text-xl font-medium text-brand-navy mb-6">Order Details</h2>

              <div className="space-y-4 mb-8">
                <Input
                  label="Your Name"
                  placeholder="Jane Doe"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
                <Input
                  label="WhatsApp Number"
                  placeholder="234..."
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  helper="We need this to confirm your order via WhatsApp."
                />
              </div>

              <div className="border-t border-gray-100 pt-6 space-y-3">
                <div className="flex justify-between items-center text-sm font-body text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatPrice(total())}</span>
                </div>
                <div className="flex justify-between items-center text-lg font-display font-medium text-brand-navy pt-2">
                  <span>Total</span>
                  <span>{formatPrice(total())}</span>
                </div>
              </div>

              <div className="mt-8">
                <WhatsAppButton
                  items={items}
                  totalPrice={total()}
                  customerName={customerName}
                  customerPhone={customerPhone}
                  disabled={!customerName || !customerPhone}
                  onSuccess={() => {
                    clearCart()
                    // Redirect is handled by window.open in WhatsAppButton
                  }}
                />
              </div>

              <p className="mt-4 text-[10px] text-center text-gray-400 font-body leading-relaxed">
                By clicking the button above, your order details will be sent to Lawluxe Nails via WhatsApp for final confirmation and payment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
