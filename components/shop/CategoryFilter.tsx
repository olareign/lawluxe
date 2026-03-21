// components/shop/CategoryFilter.tsx
'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const categories = [
  { label: 'All',      value: 'all'      },
  { label: 'Press-On', value: 'press-on' },
  { label: 'Kits',     value: 'kit'      },
  { label: 'Custom',   value: 'custom'   },
]

export default function CategoryFilter({ active }: { active: string }) {
  const router      = useRouter()
  const pathname    = usePathname()
  const searchParams = useSearchParams()

  function handleSelect(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value === 'all') {
      params.delete('category')
    } else {
      params.set('category', value)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="sticky top-[64px] bg-brand-cream/95 backdrop-blur-md z-30 py-3 border-b border-gray-200" role="tablist" aria-label="Filter products by category">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.value}
            role="tab"
            aria-selected={active === cat.value}
            onClick={() => handleSelect(cat.value)}
            className={cn(
              'flex-shrink-0 px-5 py-2 rounded-full font-body text-sm font-medium transition-all duration-150',
              active === cat.value
                ? 'bg-brand-navy text-brand-cream'
                : 'bg-white border border-gray-200 text-gray-500 hover:border-brand-gold hover:text-brand-navy',
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  )
}
