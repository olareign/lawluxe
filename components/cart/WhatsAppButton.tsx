// components/cart/WhatsAppButton.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import { buildWhatsAppURL } from '@/lib/whatsapp'
import type { CartItem } from '@/types'

interface Props {
  items:         CartItem[]
  totalPrice:    number
  customerName:  string
  customerPhone: string
  disabled:      boolean
  onSuccess:     () => void
}

export default function WhatsAppButton({
  items,
  totalPrice,
  customerName,
  customerPhone,
  disabled,
  onSuccess,
}: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function handleOrder() {
    if (disabled || loading) return
    setLoading(true)
    setError('')

    try {
      // Orders go through the API so the total is recomputed from DB prices
      // and the order is linked to the signed-in customer.
      const res = await fetch('/api/orders', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          customer_name:  customerName,
          customer_phone: customerPhone,
          items,
          total_price:    totalPrice,
        }),
      })

      if (res.status === 401) {
        router.push('/login?next=/cart')
        return
      }

      const order = await res.json().catch(() => null)

      if (!res.ok) {
        setError(order?.error ?? 'Failed to place order. Please try again.')
        return
      }

      // Use the server's order number and total so the WhatsApp message
      // matches what was actually stored.
      const url = buildWhatsAppURL({
        items,
        totalPrice:   order.total_price ?? totalPrice,
        customerName,
        customerPhone,
        orderNumber:  order.order_number,
      })

      onSuccess()
      window.open(url, '_blank')
    } catch (err) {
      console.error('Order error:', err)
      setError('Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <button
        onClick={handleOrder}
        disabled={disabled || loading}
        className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 text-base rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <MessageCircle className="w-5 h-5" />
        {loading ? 'Processing...' : 'Order via WhatsApp'}
      </button>

      {error && (
        <p role="alert" className="text-xs text-status-error font-medium text-center">
          {error}
        </p>
      )}
    </div>
  )
}
