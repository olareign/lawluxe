// components/cart/WhatsAppButton.tsx
'use client'

import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { buildWhatsAppURL } from '@/lib/whatsapp'
import { supabase } from '@/lib/supabase'
import { generateReference } from '@/lib/utils'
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
  const [loading, setLoading] = useState(false)

  async function handleOrder() {
    if (disabled || loading) return
    setLoading(true)

    try {
      // 1. Get count for reference
      const { count } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })

      const orderNumber = generateReference('ORD', count ?? 0)

      // 2. Save order to Supabase
      const { error } = await supabase.from('orders').insert({
        order_number:   orderNumber,
        customer_name:  customerName,
        customer_phone: customerPhone,
        items,
        total_price:    totalPrice,
        status:         'pending',
      })

      if (error) throw error

      // 3. Build WhatsApp URL
      const url = buildWhatsAppURL({
        items,
        totalPrice,
        customerName,
        customerPhone,
        orderNumber,
      })

      // 4. Redirect and cleanup
      onSuccess()
      window.open(url, '_blank')
    } catch (err) {
      console.error('Order error:', err)
      alert('Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleOrder}
      disabled={disabled || loading}
      className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 text-base rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <MessageCircle className="w-5 h-5" />
      {loading ? 'Processing...' : 'Order via WhatsApp'}
    </button>
  )
}
