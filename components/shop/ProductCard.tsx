// components/shop/ProductCard.tsx
import Link from 'next/link'
import Image from 'next/image'
import Badge from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/types'

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/shop/${product.slug}`} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden transition-all duration-150 hover:shadow-hover hover:-translate-y-1 group block">
      <div className="relative aspect-square overflow-hidden rounded-t-lg bg-gray-100">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={`${product.name} — nail design`}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl" aria-hidden="true">💅</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge variant={product.category as 'press-on' | 'service' | 'custom' | 'kit'}>{product.category}</Badge>
        </div>
      </div>
      <div className="p-4">
        <p className="font-display text-base font-medium text-brand-navy leading-tight line-clamp-2">{product.name}</p>
        <p className="font-display text-sm text-brand-gold mt-1">From {formatPrice(product.base_price)}</p>
      </div>
    </Link>
  )
}
