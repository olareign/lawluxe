// components/cart/CartItem.tsx
'use client'

import Image from 'next/image'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import type { CartItem as ICartItem } from '@/types'

export default function CartItem({ item }: { item: ICartItem }) {
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem     = useCartStore((s) => s.removeItem)

  return (
    <div className="flex gap-4 py-6 border-b border-gray-100 last:border-b-0">
      <div className="relative w-20 h-24 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
        {item.product.images[0] ? (
          <Image
            src={item.product.images[0]}
            alt={item.product.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-2xl" aria-hidden="true">💅</span>
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-display text-base font-medium text-brand-navy line-clamp-2">{item.product.name}</h3>
          <button
            onClick={() => removeItem(item.product.id)}
            className="p-1 text-gray-400 hover:text-status-error transition-colors duration-150 flex-shrink-0"
            aria-label="Remove item"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
          {Object.entries(item.selectedOptions).map(([key, val]) => (
            <span key={key} className="font-body text-xs text-gray-400">
              <span className="capitalize">{key}</span>: {val}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center border border-gray-200 rounded-md overflow-hidden">
            <button
              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
              className="p-1.5 text-brand-navy hover:bg-gray-50 transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center font-body text-sm font-medium text-brand-navy">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
              className="p-1.5 text-brand-navy hover:bg-gray-50 transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="font-display text-sm font-medium text-brand-navy">
            {formatPrice(item.unitPrice * item.quantity)}
          </p>
        </div>
      </div>
    </div>
  )
}
