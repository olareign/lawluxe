// app/(public)/shop/[slug]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getProductBySlug, getProducts } from '@/lib/supabase'
import CustomisationPicker from '@/components/shop/CustomisationPicker'
import ProductCard         from '@/components/shop/ProductCard'
import Badge               from '@/components/ui/Badge'
import { formatPrice }     from '@/lib/utils'
import type { Metadata }   from 'next'

interface Props { params: Promise<{ slug: string }> }

// Content is admin-managed: regenerate at most every 5 minutes (ISR)
// rather than freezing at build time or hitting the DB on every request.
export const revalidate = 300

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product  = await getProductBySlug(slug)
  if (!product) return { title: 'Product not found — Lawluxe Nails' }
  return {
    title:       `${product.name} — Lawluxe Nails`,
    description: product.description ?? `Shop ${product.name} at Lawluxe Nails.`,
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug }    = await params
  const product     = await getProductBySlug(slug)
  if (!product) notFound()

  const related = (await getProducts(product.category)).filter((p) => p.id !== product.id).slice(0, 4)

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4" aria-label="Breadcrumb">
        <ol className="flex items-center flex-wrap gap-1 font-body text-sm text-gray-400">
          <li><Link href="/" className="hover:text-brand-navy transition-colors duration-150">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/shop" className="hover:text-brand-navy transition-colors duration-150">Shop</Link></li>
          <li aria-hidden="true">/</li>
          <li className="text-brand-navy truncate max-w-[160px] sm:max-w-none">{product.name}</li>
        </ol>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-[55%_45%] gap-12 items-start">

          {/* Left — Images */}
          <div>
            <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-gray-100 shadow-sm">
              {product.images[0] ? (
                <Image
                  src={product.images[0]}
                  alt={`${product.name} — main product image`}
                  fill
                  priority
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-6xl" aria-hidden="true">💅</span>
                </div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3 mt-3">
                {product.images.slice(1, 5).map((img, i) => (
                  <div key={i} className="relative aspect-square rounded-md overflow-hidden bg-gray-100">
                    <Image
                      src={img}
                      alt={`${product.name} view ${i + 2}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right — Details */}
          <div className="lg:sticky lg:top-24">
            <Badge variant={product.category as 'press-on' | 'service' | 'custom' | 'kit'} className="mb-4">
              {product.category}
            </Badge>
            <h1 className="font-display text-3xl lg:text-4xl font-semibold text-brand-navy leading-tight mb-3">{product.name}</h1>
            <p className="font-display text-2xl text-brand-gold mb-6">From {formatPrice(product.base_price)}</p>

            <CustomisationPicker product={product} options={product.options} />

            {product.description && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h2 className="font-body text-sm font-medium text-brand-navy mb-3 tracking-wide uppercase">Description</h2>
                <p className="font-body text-base text-gray-500 leading-relaxed">{product.description}</p>
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="font-display text-2xl font-medium text-brand-navy mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
