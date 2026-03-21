// components/shop/CustomisationPicker.tsx
'use client'

import { useState } from 'react'
import { useCartStore } from '@/store/cart'
import { cn, formatPrice } from '@/lib/utils'
import type { Product, CustomisationOption } from '@/types'

interface Props {
  product: Product
  options: CustomisationOption[]
}

export default function CustomisationPicker({ product, options }: Props) {
  const addItem = useCartStore((s) => s.addItem)
  const [added,           setAdded]           = useState(false)
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({})

  const grouped = options.reduce<Record<string, CustomisationOption[]>>((acc, opt) => {
    if (!acc[opt.option_type]) acc[opt.option_type] = []
    acc[opt.option_type].push(opt)
    return acc
  }, {})

  const priceModifier = Object.entries(selectedOptions).reduce((sum, [type, label]) => {
    const opt = options.find((o) => o.option_type === type && o.label === label)
    return sum + (opt?.price_modifier ?? 0)
  }, 0)
  const totalPrice = product.base_price + priceModifier

  function toggle(type: string, label: string) {
    setSelectedOptions((prev) => {
      if (prev[type] === label) {
        const next = { ...prev }
        delete next[type]
        return next
      }
      return { ...prev, [type]: label }
    })
  }

  function handleAddToCart() {
    addItem({ product, selectedOptions, quantity: 1, unitPrice: totalPrice })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div>
      {Object.entries(grouped).map(([type, opts]) => (
        <div key={type} className="mb-5">
          <p className="font-body text-sm font-medium text-brand-navy mb-2 tracking-wide capitalize">{type}</p>
          <div className="flex flex-wrap gap-2">
            {opts.map((opt) => {
              const isSelected = selectedOptions[type] === opt.label
              return (
                <button
                  key={opt.id}
                  onClick={() => toggle(type, opt.label)}
                  className={cn(
                    'px-4 py-2 rounded-full border font-body text-sm cursor-pointer transition-all duration-150',
                    isSelected
                      ? 'border-brand-gold bg-brand-gold/10 text-brand-navy font-medium'
                      : 'border-gray-200 text-gray-500 hover:border-brand-gold hover:text-brand-navy',
                  )}
                >
                  {opt.label}
                  {opt.price_modifier > 0 && (
                    <span className="ml-1 text-brand-gold text-xs">+{formatPrice(opt.price_modifier)}</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {/* Dynamic price total */}
      <div className="mt-6 flex items-center justify-between py-4 border-t border-gray-200">
        <div>
          <p className="font-display text-2xl font-medium text-brand-navy">{formatPrice(totalPrice)}</p>
          {priceModifier > 0 && (
            <p className="font-body text-xs text-gray-400 mt-0.5">Base {formatPrice(product.base_price)} + options</p>
          )}
        </div>
      </div>

      <button
        onClick={handleAddToCart}
        className="w-full mt-4 inline-flex items-center justify-center gap-2 px-8 py-4 text-base rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]"
      >
        {added ? '✓ Added to Cart' : 'Add to Cart'}
      </button>
    </div>
  )
}
