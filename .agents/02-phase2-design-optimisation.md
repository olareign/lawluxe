# Lawluxe Nails — Phase 2 Design Optimisation Prompt
# Match the reference design + add real fallback images

---

## YOUR ROLE

You are optimising the existing Phase 2 homepage to match a specific design reference. The structure, routing, and data fetching already work — this is a visual and image upgrade only.

**Do not change any routing, API routes, Supabase queries, or auth logic.**
**Do not change `tailwind.config.ts`, `globals.css`, `postcss.config.js`, or `next.config.ts`.**
**Do not change any files outside of `components/home/`, `components/shared/`, and `app/(public)/page.tsx`.**

---

## WHAT THIS PROMPT DOES

1. Replaces every grey `<div>` placeholder with a real fallback image from `unsplash.com` (free, no API key needed — use direct image URLs)
2. Reworks each section's layout and spacing to closely match the reference design
3. All fallback images are swappable by the admin in Phase 4 — they are stored as default `src` values that get overridden when the admin uploads real photos via Cloudinary

---

## ABSOLUTE RULES — DO NOT VIOLATE

1. **Never use `next/image` with `/public/images/` paths** — those files don't exist. Use `<img>` tags with Unsplash URLs as `src`.
2. **All Unsplash URLs must use the format:** `https://images.unsplash.com/photo-[ID]?w=800&q=80&auto=format&fit=crop` — this format is stable and cacheable.
3. **Never use `@apply` in any CSS file.**
4. **`'use client'` must be the first line of any component using hooks.**
5. **Do not remove or rename any component exports** — other files import from them.
6. **After each section is reworked, check `localhost:3000` before moving to the next.**

---

## REFERENCE DESIGN OBSERVATIONS

Study these carefully — every decision below comes from the reference image:

### Hero
- Cream background, no full-bleed dark overlay
- Large serif headline, left column — text is 3 lines at large size
- Right column: tall portrait photo (`aspect-[4/5]`) of a woman showing her nails — real photo, rounded rectangle
- Below the right-column photo: a mini product card floating at bottom-left — small product photo, product name, 5 star icons, price, "See More" link
- CTAs are two small dark buttons side by side ("Book Appointment" and "Shop Now")
- Social proof row: 5 gold stars + "5.0" text

### About Section
- Two overlapping REAL photos left (back one rotated ~-3deg, front one straight, offset down-right)
- Real nail photography — not placeholder boxes
- Serif heading right, body copy, "More About Us" secondary button

### Price Guide
- Centred "PRICING PLAN" overline, "Price Guide" heading
- Each category column has a small **square photo** (real nail photo) beside the category name
- Rows: service name left, price right — clean, no decorative elements

### Featured Products
- Left: "OUR PRODUCTS" overline + "Luxe Nail Products" heading
- Right: "View All Products" link top-right
- **3-column grid** (not 4) for better visual balance
- Each product card: real product photo (square), product name, price below
- Clean white cards, subtle shadow

### Gallery Teaser
- Layout is REVERSED from current — large photo RIGHT, text + CTA LEFT
- The photo is a single full-width image (not a 2×2 grid)
- Large, landscape or portrait nail art photo with rounded corners
- "NAIL GALLERY" overline, "Explore Our Luxe Nail Gallery" heading, body copy, "View Gallery" button

### Specialists
- 3 cards in a row
- Real headshots — portrait photos showing people from waist up
- Name below photo, role/title below name
- Cards have no border or background — just the photo + text

### Testimonials
- Clean white card layout
- 5 gold stars top
- Long italic quote
- Small avatar circles at bottom with customer name

---

## TASK 1 — Create a central image constants file

Create `lib/images.ts` — this is the single place where all fallback images are defined. When the admin uploads real photos via Cloudinary in Phase 4, these defaults will be overridden by DB values. For now they provide beautiful real content.

```typescript
// lib/images.ts
// Default fallback images used before admin uploads real content.
// All images are from Unsplash (free to use, no API key required).
// Replace src values here OR via the admin panel in Phase 4.

export const IMAGES = {
  // Hero section
  hero: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80&auto=format&fit=crop',

  // About section — collage (two overlapping images)
  aboutBack:  'https://images.unsplash.com/photo-1604902396830-aca29e19b067?w=800&q=80&auto=format&fit=crop',
  aboutFront: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80&auto=format&fit=crop',

  // Price guide category thumbnails
  manicureThumb: 'https://images.unsplash.com/photo-1604902396830-aca29e19b067?w=200&q=80&auto=format&fit=crop',
  pedicureThumb: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=200&q=80&auto=format&fit=crop',

  // Gallery teaser — single large photo
  galleryTeaser: 'https://images.unsplash.com/photo-1604902396830-aca29e19b067?w=900&q=80&auto=format&fit=crop',

  // Specialist placeholder headshots (used when no specialist is in DB)
  specialists: [
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&q=80&auto=format&fit=crop',
  ],
} as const
```

---

## TASK 2 — Rework `components/home/HeroSection.tsx`

Replace the entire file. Key changes vs current:
- Right column uses real nail photo (tall portrait, `aspect-[4/5]`)
- Mini product card uses a real product photo fallback
- Better proportions and spacing matching the reference

```typescript
// components/home/HeroSection.tsx
import Link from 'next/link'
import StarRating from '@/components/shared/StarRating'
import { formatPrice } from '@/lib/utils'
import { IMAGES } from '@/lib/images'
import type { Product } from '@/types'

interface HeroSectionProps {
  featuredProduct?: Product | null
}

export default function HeroSection({ featuredProduct }: HeroSectionProps) {
  return (
    <section className="pt-28 pb-16 bg-brand-cream" aria-label="Hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* LEFT — Text column */}
          <div className="pt-4 lg:pt-8 animate-fade-in-up">
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-brand-navy leading-[1.1] tracking-tight mb-5">
              Elevate Your Nails With Pure, Natural Elegance
            </h1>
            <p className="font-body text-sm lg:text-base text-gray-500 leading-relaxed mb-8 max-w-sm">
              At Lawluxe, nail care is more than polish — it&apos;s an experience. We blend natural products, expert techniques, and trend-driven artistry to give your nails a flawless, lasting glow.
            </p>

            {/* CTAs — compact, side by side */}
            <div className="flex items-center gap-3 flex-wrap mb-8">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]"
              >
                Book Appointment
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm rounded-md bg-transparent text-brand-navy font-body font-medium tracking-wide border border-gray-300 transition-all duration-150 hover:border-brand-navy active:scale-[0.98]"
              >
                Shop Now
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-2">
              <StarRating />
              <span className="font-body text-sm font-medium text-brand-navy">5.0</span>
            </div>
          </div>

          {/* RIGHT — Image column */}
          <div className="relative">
            {/* Main hero image — real nail photo */}
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-md">
              <img
                src={IMAGES.hero}
                alt="Beautiful nail art — Lawluxe Nails"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Featured product mini-card — floats below the photo */}
            {featuredProduct ? (
              <Link
                href={`/shop/${featuredProduct.slug}`}
                className="mt-4 bg-white rounded-xl border border-gray-200 shadow-sm flex items-center gap-3 p-3 max-w-[220px] hover:shadow-md transition-shadow duration-150 block"
              >
                <div className="w-14 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                  {featuredProduct.images[0] ? (
                    <img src={featuredProduct.images[0]} alt={featuredProduct.name} className="w-full h-full object-cover" />
                  ) : (
                    <img src={IMAGES.hero} alt={featuredProduct.name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm font-medium text-brand-navy truncate leading-tight">
                    {featuredProduct.name}
                  </p>
                  <div className="flex items-center gap-0.5 mt-1">
                    <StarRating size="w-3 h-3" />
                    <span className="font-body text-xs text-gray-400 ml-1">(5.0)</span>
                  </div>
                  <p className="font-body text-xs text-brand-gold mt-1 font-medium">
                    {formatPrice(featuredProduct.base_price)}
                  </p>
                  <p className="font-body text-xs text-brand-gold underline mt-0.5">See More</p>
                </div>
              </Link>
            ) : (
              /* Fallback mini card when no featured product in DB */
              <div className="mt-4 bg-white rounded-xl border border-gray-200 shadow-sm flex items-center gap-3 p-3 max-w-[220px]">
                <div className="w-14 h-16 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={IMAGES.hero} alt="Nail product" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm font-medium text-brand-navy">Luxe Nail Polish</p>
                  <div className="flex items-center gap-0.5 mt-1">
                    <StarRating size="w-3 h-3" />
                    <span className="font-body text-xs text-gray-400 ml-1">(5.0)</span>
                  </div>
                  <p className="font-body text-xs text-brand-gold mt-1 font-medium">₦12,000</p>
                  <Link href="/shop" className="font-body text-xs text-brand-gold underline mt-0.5 block">
                    See More
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
```

---

## TASK 3 — Rework `components/shared/CollageImageBlock.tsx`

Replace the grey placeholder divs with real nail photos. The back image is rotated -3deg, the front image is straight and offset to the bottom-right.

```typescript
// components/shared/CollageImageBlock.tsx
import { IMAGES } from '@/lib/images'

interface CollageImageBlockProps {
  backSrc?:  string
  frontSrc?: string
}

export default function CollageImageBlock({
  backSrc  = IMAGES.aboutBack,
  frontSrc = IMAGES.aboutFront,
}: CollageImageBlockProps) {
  return (
    <div className="relative w-full h-[480px] md:h-[540px]">
      {/* Gold accent — decorative */}
      <div
        className="absolute bottom-[-12px] left-[-12px] w-16 h-16 rounded-sm bg-brand-gold/20"
        style={{ zIndex: -1 }}
        aria-hidden="true"
      />

      {/* Back image — rotated CCW, sits behind */}
      <div className="absolute top-0 left-0 w-[72%] h-[82%] rounded-xl overflow-hidden shadow-sm rotate-[-3deg] z-0">
        <img
          src={backSrc}
          alt="Nail detail close-up"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Front image — straight, overlaps bottom-right */}
      <div className="absolute bottom-0 right-0 w-[68%] h-[76%] rounded-xl overflow-hidden shadow-md z-10">
        <img
          src={frontSrc}
          alt="Finished nail art"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  )
}
```

---

## TASK 4 — Rework `components/home/PricingTable.tsx`

Add real thumbnail photos next to each category name, matching the reference design. The thumbnails come from `IMAGES` constants.

```typescript
// components/home/PricingTable.tsx
import { formatPrice } from '@/lib/utils'
import { IMAGES } from '@/lib/images'

const pricingData = [
  {
    category:  'Manicure',
    thumbnail: IMAGES.manicureThumb,
    items: [
      { name: 'Classic Manicure',    price: 8000  },
      { name: 'Organic Manicure',    price: 10000 },
      { name: 'Gel Polish Manicure', price: 12000 },
      { name: 'Lux Spa Manicure',    price: 15000 },
      { name: 'French Manicure',     price: 11000 },
    ],
  },
  {
    category:  'Pedicure',
    thumbnail: IMAGES.pedicureThumb,
    items: [
      { name: 'Classic Pedicure',          price: 10000 },
      { name: 'Organic Pedicure',          price: 12000 },
      { name: 'Gel Polish Pedicure',       price: 14000 },
      { name: 'Lux Spa Pedicure',          price: 18000 },
      { name: 'Deluxe Hot Stone Pedicure', price: 20000 },
    ],
  },
]

export default function PricingTable() {
  return (
    <section className="py-16 lg:py-20 bg-brand-cream" aria-label="Price Guide">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">
          Pricing Plan
        </p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-2">
          Price Guide
        </h2>
        <p className="font-body text-sm text-gray-400 text-center mb-12">
          Simple pricing for nails you&apos;ll love to show off.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {pricingData.map((col) => (
            <div key={col.category}>
              {/* Category header — real thumbnail photo */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={col.thumbnail}
                    alt={`${col.category} nail service`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="font-display text-xl font-medium text-brand-navy">{col.category}</h3>
              </div>

              {/* Price rows */}
              {col.items.map((item) => (
                <div key={item.name} className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-b-0">
                  <span className="font-body text-sm text-gray-600">{item.name}</span>
                  <span className="font-display text-sm font-medium text-brand-navy">{formatPrice(item.price)}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

---

## TASK 5 — Rework `components/home/FeaturedProducts.tsx`

Change from 4-column to 3-column grid to match the reference. Keep product cards identical.

```typescript
// components/home/FeaturedProducts.tsx
import Link from 'next/link'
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
          <img
            src={product.images[0]}
            alt={`${product.name} — nail design`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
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
```

---

## TASK 6 — Rework `components/home/GalleryTeaser.tsx`

**Major layout change:** In the reference, the large photo is on the RIGHT and the text is on the LEFT. The gallery shows one large single image instead of a 2×2 grid. Use a real nail art photo as fallback.

```typescript
// components/home/GalleryTeaser.tsx
import Link from 'next/link'
import { IMAGES } from '@/lib/images'
import type { GalleryImage } from '@/types'

export default function GalleryTeaser({ images }: { images: GalleryImage[] }) {
  // Use first DB image if available, otherwise use the fallback
  const displayImage = images[0]?.cloudinary_url ?? IMAGES.galleryTeaser

  return (
    <section className="py-16 lg:py-20 bg-brand-cream" aria-label="Nail Gallery">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* LEFT — Text (matches reference layout) */}
          <div>
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
              Nail Gallery
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-medium text-brand-navy mb-4">
              Explore Our Luxe Nail Gallery
            </h2>
            <p className="font-body text-base text-gray-500 leading-relaxed mb-8 max-w-md">
              Browse our gallery of polished looks and artistic nail designs — your next Lawluxe style starts here.
            </p>
            <Link
              href="/gallery"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]"
            >
              View Gallery
            </Link>
          </div>

          {/* RIGHT — Single large photo (matches reference layout) */}
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-md">
            <img
              src={displayImage}
              alt="Lawluxe nail art gallery"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
```

---

## TASK 7 — Rework `components/shared/SpecialistCard.tsx`

Match the reference: no card border or background, just a photo + name + role. Cleaner, more editorial.

```typescript
// components/shared/SpecialistCard.tsx
import { getInitials } from '@/lib/utils'
import type { Specialist } from '@/types'

export default function SpecialistCard({ specialist }: { specialist: Specialist }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-full aspect-[3/4] rounded-xl overflow-hidden bg-gray-100 mb-4">
        {specialist.photo_url ? (
          <img
            src={specialist.photo_url}
            alt={`${specialist.name} — ${specialist.role}`}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <span className="font-display text-3xl text-gray-400">
              {getInitials(specialist.name)}
            </span>
          </div>
        )}
      </div>
      <p className="font-display text-base font-medium text-brand-navy">{specialist.name}</p>
      <p className="font-body text-sm text-gray-400 mt-0.5">{specialist.role}</p>
    </div>
  )
}
```

---

## TASK 8 — Rework `components/home/SpecialistsSection.tsx`

Add fallback specialist cards using the Unsplash portrait photos when the DB is empty. In the reference, 3 specialists are always shown. If the DB has data, use it — if not, show 3 placeholder specialists with real photos.

```typescript
// components/home/SpecialistsSection.tsx
import SpecialistCard from '@/components/shared/SpecialistCard'
import { IMAGES } from '@/lib/images'
import type { Specialist } from '@/types'

const fallbackSpecialists: Specialist[] = [
  {
    id:            'fallback-1',
    name:          'Adaeze Okonkwo',
    role:          'Senior Nail Artist',
    photo_url:     IMAGES.specialists[0],
    display_order: 1,
    created_at:    '',
  },
  {
    id:            'fallback-2',
    name:          'Chisom Eze',
    role:          'Nail Technician',
    photo_url:     IMAGES.specialists[1],
    display_order: 2,
    created_at:    '',
  },
  {
    id:            'fallback-3',
    name:          'Ngozi Bello',
    role:          'Wig & Nail Specialist',
    photo_url:     IMAGES.specialists[2],
    display_order: 3,
    created_at:    '',
  },
]

export default function SpecialistsSection({ specialists }: { specialists: Specialist[] }) {
  // Use DB data if available, otherwise show fallback specialists
  const displaySpecialists = specialists.length > 0 ? specialists : fallbackSpecialists

  return (
    <section className="py-16 lg:py-20 bg-white" aria-label="Our Specialists">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">
          Our Specialists
        </p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-3">
          Our Nail Specialists
        </h2>
        <p className="font-body text-sm text-gray-400 text-center max-w-xl mx-auto mb-12">
          The Lawluxe team is passionate about nails. From classic manicures to advanced nail art, our specialists combine creativity, technique, and care to deliver flawless results.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {displaySpecialists.map((s) => (
            <SpecialistCard key={s.id} specialist={s} />
          ))}
        </div>
      </div>
    </section>
  )
}
```

---

## TASK 9 — Rework `components/home/TestimonialsSection.tsx`

Add a fallback testimonial so the section always shows on the homepage. Match the reference card style — star rating top, italic quote, small avatar circles at bottom.

```typescript
// components/home/TestimonialsSection.tsx
import TestimonialCard from '@/components/shared/TestimonialCard'
import type { Testimonial } from '@/types'

const fallbackTestimonials: Testimonial[] = [
  {
    id:            'fallback-1',
    customer_name: 'Amara Johnson',
    location:      'Lagos, Nigeria',
    quote:         'My Lawluxe pedicure was such a relaxing experience from start to finish. The products felt soothing, and the polish was applied with incredible care. My feet felt softer, refreshed, and healthier than ever. The treatment lasted longer than expected, and the staff made me feel comfortable the entire visit.',
    avatar_url:    null,
    is_visible:    true,
    display_order: 1,
    created_at:    '',
  },
  {
    id:            'fallback-2',
    customer_name: 'Chidinma Obi',
    location:      'Abuja, Nigeria',
    quote:         'The press-on nails I ordered were absolutely stunning. They arrived quickly and the quality was beyond what I expected. The customisation options made it so personal. I received so many compliments and everyone wanted to know where I got them from!',
    avatar_url:    null,
    is_visible:    true,
    display_order: 2,
    created_at:    '',
  },
  {
    id:            'fallback-3',
    customer_name: 'Blessing Adeyemi',
    location:      'Port Harcourt, Nigeria',
    quote:         'I came in for a wig revamp and walked out feeling completely transformed. The attention to detail was incredible. Lawluxe truly delivers on their promise of luxury and expertise. Already booked my next appointment!',
    avatar_url:    null,
    is_visible:    true,
    display_order: 3,
    created_at:    '',
  },
]

export default function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  const displayTestimonials = testimonials.length > 0 ? testimonials : fallbackTestimonials

  return (
    <section className="py-16 lg:py-20 bg-brand-cream" aria-label="Testimonials">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">
          Testimonials
        </p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-12">
          What Our Clients Say?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayTestimonials.map((t) => (
            <TestimonialCard key={t.id} testimonial={t} />
          ))}
        </div>
      </div>
    </section>
  )
}
```

---

## TASK 10 — Rework `components/home/ServicesSection.tsx`

Tighten the visual to match the reference — slightly more compact card padding, same 4-column layout.

```typescript
// components/home/ServicesSection.tsx
import { Sparkles, Droplets, Scissors, Crown } from 'lucide-react'

const services = [
  { icon: Sparkles, name: 'Manicure',   desc: 'Classic to luxury manicures that keep your hands looking polished and refined.' },
  { icon: Droplets, name: 'Pedicure',   desc: 'Relaxing pedicure treatments that leave your feet soft, clean, and beautiful.' },
  { icon: Scissors, name: 'Wig Revamp', desc: 'Professional wig restoration and styling to bring your hairpiece back to life.' },
  { icon: Crown,    name: 'Wigging',    desc: 'Expert wig installation and customisation for a natural, seamless look.' },
]

export default function ServicesSection() {
  return (
    <section className="py-16 bg-white" aria-label="Our Services">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">
          Nail Care Services
        </p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-10">
          Beautiful Nails, Crafted With Care And Style
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
          {services.map(({ icon: Icon, name, desc }) => (
            <div key={name} className="bg-brand-cream rounded-xl p-5 text-center transition-all duration-150 hover:shadow-md hover:-translate-y-1">
              <div className="w-11 h-11 rounded-full bg-brand-navy flex items-center justify-center mx-auto mb-3">
                <Icon className="w-5 h-5 text-brand-gold" />
              </div>
              <h3 className="font-display text-base font-medium text-brand-navy mb-2">{name}</h3>
              <p className="font-body text-xs text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

---

## TASK 11 — Rework `components/home/FeaturesStrip.tsx`

Match the reference more closely — the strip has a true dark (near-black) background, and the icon circles are slightly smaller and more refined.

```typescript
// components/home/FeaturesStrip.tsx
import { MapPin, Sparkles, Palette } from 'lucide-react'

const features = [
  { icon: MapPin,   title: 'Convenient Location',  desc: 'Visit us in a welcoming space designed for nail care and relaxation.' },
  { icon: Sparkles, title: 'Expert Nail Artists',   desc: 'Skilled professionals who perfect every detail, from shaping to finishing.' },
  { icon: Palette,  title: 'Creative Nail Designs', desc: 'Classic styles or bold art — we craft looks that match your personality.' },
]

export default function FeaturesStrip() {
  return (
    <section className="py-12 bg-brand-navy" aria-label="Features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-white/10">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center px-8 py-2">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-brand-gold" />
              </div>
              <h3 className="font-display text-base font-medium text-brand-cream mb-1.5">{title}</h3>
              <p className="font-body text-xs text-brand-cream/60 leading-relaxed max-w-[180px]">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

---

## TASK 12 — Final check and commit

Run the dev server and verify the homepage visually matches the reference design:

```bash
pnpm dev 2>&1 | grep -v "MallocStackLogging"
```

Open `localhost:3000` and scroll through the full page. Confirm:

- [ ] **Hero:** Real nail photo in right column. Mini product card with real photo below it. Two compact CTA buttons. 5 gold stars.
- [ ] **Features strip:** Dark navy, 3 blocks with icons, tight padding.
- [ ] **About:** TWO real overlapping photos left (one rotated, one straight). Text + button right.
- [ ] **Services:** 4 compact cards on cream background.
- [ ] **Price guide:** Real nail thumbnail photos next to Manicure and Pedicure category names. Clean price rows.
- [ ] **Featured products:** 3-column grid (not 4). Shows when products exist in DB.
- [ ] **Gallery teaser:** Text LEFT, single large real nail photo RIGHT. "View Gallery" button uses dark navy style.
- [ ] **Specialists:** 3 real portrait photos showing. Uses fallback data when DB is empty.
- [ ] **Testimonials:** 3 testimonial cards showing. Uses fallback data when DB is empty.
- [ ] **No broken images** anywhere on the page. Every image loads.
- [ ] **No console errors** in browser DevTools.

Run TypeScript check:
```bash
pnpm tsc --noEmit
```

Fix any errors. Then build:
```bash
pnpm run build
```

Once build passes, commit:
```bash
git add .
git commit -m "design: optimise homepage to match reference — real fallback images, layout refinements"
git push origin main
```

---

## HOW ADMIN OVERRIDES THESE IMAGES LATER (Phase 4)

When the admin uploads real photos via the admin panel in Phase 4:

- **Hero image:** Admin uploads a product photo → its Cloudinary URL gets stored in `products.images[]` → the featured product mini-card uses the real URL automatically
- **About collage:** A `site_settings` table will store `about_back_image` and `about_front_image` Cloudinary URLs — `CollageImageBlock` will accept these as props
- **Price guide thumbnails:** Admin uploads gallery images tagged as service thumbnails
- **Gallery teaser:** The first image in `gallery_images` table automatically replaces the fallback
- **Specialists:** Admin adds real specialist photos via `/admin/specialists` — these override the fallback cards entirely
- **Testimonials:** Admin adds real testimonials via `/admin/testimonials` — these override the fallback cards entirely

No code changes are needed in Phase 5 for the Specialists, Testimonials, and Gallery sections — the fallback logic already handles the switch automatically.