// components/home/FeaturedProducts.tsx
import Link from 'next/link'
import Image from 'next/image'
import { ChevronRight } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/types'

function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/shop/${product.slug}`}
      className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-150 hover:shadow-hover hover:-translate-y-1 group block"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={`${product.name} — nail design`}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <span className="text-4xl" aria-hidden="true">💅</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge variant={product.category as 'press-on' | 'service' | 'custom' | 'kit'}>
            {product.category}
          </Badge>
        </div>
      </div>
      <div className="p-4">
        <p className="font-display text-base font-medium text-brand-navy leading-tight line-clamp-2 mb-1">
          {product.name}
        </p>
        <p className="font-display text-sm text-brand-gold font-medium">
          {formatPrice(product.base_price)}
        </p>
      </div>
    </Link>
  )
}

export default function FeaturedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null

  return (
    <section className="py-16 bg-white" aria-label="Featured Products">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-1">
              Our Products
            </p>
            <h2 className="font-display text-3xl font-medium text-brand-navy">
              Luxe Nail Products
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden sm:flex items-center gap-1 font-body text-sm font-medium text-brand-navy hover:text-brand-gold transition-colors duration-150"
          >
            View All Products <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3-column grid matching reference */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.slice(0, 3).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="sm:hidden text-center mt-6">
          <Link href="/shop" className="font-body text-sm font-medium text-brand-navy hover:text-brand-gold transition-colors duration-150 inline-flex items-center gap-1">
            View All Products <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
