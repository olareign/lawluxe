// app/(public)/shop/page.tsx
import { Suspense } from 'react'
import { getProducts } from '@/lib/supabase'
import CategoryFilter from '@/components/shop/CategoryFilter'
import ProductCard    from '@/components/shop/ProductCard'
import type { Metadata } from 'next'

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export const metadata: Metadata = {
  title:       'Shop — Lawluxe Nails',
  description: 'Browse our collection of custom press-on nails, nail kits, and nail designs.',
}

interface ShopPageProps {
  searchParams: Promise<{ category?: string }>
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params   = await searchParams
  const category = params.category ?? 'all'
  const products = await getProducts(category === 'all' ? undefined : category)

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">Our Collection</p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy">Nail Products &amp; Services</h1>
        </div>
      </div>

      {/* Category filter — Suspense required for useSearchParams */}
      <Suspense fallback={<div className="h-[52px] bg-brand-cream border-b border-gray-200" />}>
        <CategoryFilter active={category} />
      </Suspense>

      {/* Product grid */}
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {products.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-display text-2xl text-brand-navy mb-2">No products found</p>
              <p className="font-body text-sm text-gray-400">Try a different category or check back soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
