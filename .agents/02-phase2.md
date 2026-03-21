# Lawluxe Nails — Phase 2 Agent Prompt
# Homepage, Shop, Cart & WhatsApp Order Flow

---

## YOUR ROLE

You are continuing to build the Lawluxe Nails website. Phase 1 is complete — the project runs at localhost:3000, Supabase tables exist, admin login works, and the codebase is on GitHub.

Phase 2 builds everything a customer sees and uses: the full homepage with all 9 sections, the shop, product detail pages, the cart, and the complete WhatsApp ordering flow.

Execute every task completely and in order. Do not skip, summarise, or ask for confirmation before starting.

---

## READ BEFORE WRITING ANY CODE

Open and re-read these files completely before executing Task 1:

1. `doc/UI_DESIGN_SYSTEM.md` — every className string you write must come from this document. Pay special attention to §7 (Component Specs) and §8 (Page Layouts).
2. `doc/PRD.md` — business rules, auth rules, WhatsApp message format
3. `doc/IMPLEMENTATION_PLAN.md` — Phase 2 task list

---

## ABSOLUTE RULES — SAME AS PHASE 1, ENFORCED AGAIN

1. **Never use `next/image` with local paths** — images in `/public/images/` do not exist. Use `<div className="... bg-gray-100">` placeholders for missing images, and `<img src={url}>` for Cloudinary URLs from the database.
2. **Never use `@apply` in CSS files** — all Tailwind classes go in JSX `className` props only.
3. **`'use client'` must be the very first line** of every component that uses React hooks (useState, useEffect, useRouter, useSearchParams, usePathname, Zustand stores).
4. **`searchParams` and `params` are Promises in Next.js 15** — always `await` them in page components: `const { slug } = await params`
5. **`useSearchParams()` requires a `<Suspense>` wrapper** — wrap any component that calls `useSearchParams()` in `<Suspense fallback={...}>` at the page level.
6. **Delete `app/page.tsx`** if it still exists — the homepage is `app/(public)/page.tsx` only.
7. **`app/(public)/layout.tsx` must have `<main className="pt-16">`** — the fixed navbar is 64px tall.
8. **`Promise.allSettled`** for all homepage data fetches — one Supabase failure must not crash the entire page.
9. **Sections with no DB data must return `null`** (FeaturedProducts, SpecialistsSection, TestimonialsSection) — they are invisible, not broken.
10. **GalleryTeaser shows skeleton placeholders** when DB has no images — it never returns null.

---

## PHASE 2 GOAL

By the end of this phase:
- `localhost:3000` shows the full homepage with all 9 sections rendered and styled correctly
- The page background is cream, headings are Playfair Display (serif), body text is DM Sans
- `/shop` shows a product grid with a working category filter
- `/shop/[slug]` shows a product detail page with a customisation picker that updates the price
- `/cart` shows cart items, an order summary, customer form, and the WhatsApp button
- The end-to-end flow works: add product → go to cart → fill name + phone → send order → order saved in Supabase → WhatsApp opens with pre-filled message
- `pnpm tsc --noEmit` passes with zero errors
- `pnpm run build` completes successfully

---

## TASK 1 — Verify Phase 1 is intact

Run:
```bash
pnpm dev 2>&1 | grep -v "MallocStackLogging"
```

Confirm:
- Terminal shows `✓ Ready` with no errors
- `localhost:3000` shows a cream background
- `localhost:3000/admin` redirects to `/admin/login`

If either check fails, fix it before continuing.

Also confirm `app/page.tsx` does not exist at the root level. If it does, delete it now.

---

## TASK 2 — Build `components/ui/Button.tsx`

```typescript
// components/ui/Button.tsx
'use client'

import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size    = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:   Variant
  size?:      Size
  isLoading?: boolean
}

const variants: Record<Variant, string> = {
  primary:   'inline-flex items-center justify-center gap-2 rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2',
  secondary: 'inline-flex items-center justify-center gap-2 rounded-md bg-transparent text-brand-navy font-body font-medium tracking-wide border border-brand-gold transition-all duration-150 hover:bg-brand-gold hover:text-brand-navy active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2',
  ghost:     'inline-flex items-center justify-center gap-2 rounded-md bg-transparent text-gray-500 font-body font-medium transition-colors duration-150 hover:text-brand-navy hover:bg-gray-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold',
}

const sizes: Record<Size, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', isLoading, className, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={cn(variants[variant], sizes[size], className)}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  ),
)

Button.displayName = 'Button'
export default Button
```

---

## TASK 3 — Build `components/ui/Input.tsx`

```typescript
// components/ui/Input.tsx
import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:  string
  error?:  string
  helper?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helper, className, id, ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block font-body text-sm font-medium text-brand-navy mb-1.5">
          {label}
          {props.required && <span className="text-status-error ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        aria-required={props.required}
        aria-describedby={error ? `${id}-error` : helper ? `${id}-helper` : undefined}
        className={cn(
          'w-full px-4 py-3 rounded-md bg-white border font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:shadow-gold-glow disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed',
          error ? 'border-status-error focus:border-status-error' : 'border-gray-200 focus:border-brand-gold',
          className,
        )}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 font-body text-xs text-status-error" role="alert">
          {error}
        </p>
      )}
      {helper && !error && (
        <p id={`${id}-helper`} className="mt-1.5 font-body text-xs text-gray-400">
          {helper}
        </p>
      )}
    </div>
  ),
)

Input.displayName = 'Input'
export default Input
```

---

## TASK 4 — Build `components/ui/Badge.tsx` and `components/ui/Spinner.tsx`

```typescript
// components/ui/Badge.tsx
import { cn } from '@/lib/utils'

type BadgeVariant = 'press-on' | 'service' | 'custom' | 'kit'

const badgeVariants: Record<BadgeVariant, string> = {
  'press-on': 'bg-brand-cream text-brand-navy border border-gray-200',
  'service':  'bg-brand-navy text-brand-cream',
  'custom':   'bg-brand-gold/10 text-brand-gold-dark border border-brand-gold/30',
  'kit':      'bg-gray-100 text-gray-600',
}

interface BadgeProps {
  variant:    BadgeVariant
  children:   React.ReactNode
  className?: string
}

export default function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center px-3 py-1 rounded-full font-body text-xs font-medium tracking-wide uppercase',
      badgeVariants[variant],
      className,
    )}>
      {children}
    </span>
  )
}
```

```typescript
// components/ui/Spinner.tsx
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('w-5 h-5 animate-spin text-brand-gold', className)} />
}
```

---

## TASK 5 — Build `components/layout/Navbar.tsx`

This is a `'use client'` component. It handles scroll shadow, mobile drawer, and reads the cart count from Zustand.

```typescript
// components/layout/Navbar.tsx
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingCart, Menu, X } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { cn } from '@/lib/utils'

const navLinks = [
  { label: 'Shop',    href: '/shop'    },
  { label: 'Gallery', href: '/gallery' },
  { label: 'About',   href: '/about'   },
]

export default function Navbar() {
  const pathname  = usePathname()
  const itemCount = useCartStore((s) => s.itemCount())
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [pathname])

  return (
    <>
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-40 bg-brand-cream/95 backdrop-blur-md border-b border-gray-200 transition-shadow duration-150',
        scrolled && 'shadow-sm',
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="font-display text-xl font-semibold text-brand-navy tracking-tight flex-shrink-0">
            Lawluxe Nails
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'font-body text-sm font-medium transition-colors duration-150',
                  pathname === link.href ? 'text-brand-navy' : 'text-gray-500 hover:text-brand-navy',
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/cart"
              aria-label={`View cart, ${itemCount} item${itemCount !== 1 ? 's' : ''}`}
              className="relative p-2 text-brand-navy hover:text-brand-gold transition-colors duration-150"
            >
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-gold text-brand-navy rounded-full text-[10px] font-medium flex items-center justify-center">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>

            <Link
              href="/booking"
              className="hidden lg:inline-flex items-center justify-center gap-2 px-4 py-2 text-xs rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light"
            >
              Book Now
            </Link>

            <button
              className="lg:hidden p-2 text-brand-navy"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-brand-navy/50 lg:hidden" onClick={() => setMenuOpen(false)}>
          <div
            className="absolute top-16 left-0 right-0 bg-brand-cream border-b border-gray-200 px-6 py-6 space-y-1"
            onClick={(e) => e.stopPropagation()}
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block font-body text-base font-medium text-gray-600 py-3 border-b border-gray-100 last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4">
              <Link
                href="/booking"
                className="block w-full text-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium"
              >
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
```

---

## TASK 6 — Build `components/layout/Footer.tsx`

```typescript
// components/layout/Footer.tsx
import Link from 'next/link'
import { Instagram, MessageCircle, MapPin } from 'lucide-react'

const footerLinks = [
  { label: 'Shop',    href: '/shop'    },
  { label: 'Book',    href: '/booking' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'About',   href: '/about'   },
]

export default function Footer() {
  const year   = new Date().getFullYear()
  const waLink = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`

  return (
    <footer className="bg-brand-navy text-brand-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-12">

        {/* Brand */}
        <div>
          <p className="font-display text-xl font-semibold text-brand-cream tracking-tight mb-3">
            Lawluxe Nails
          </p>
          <p className="font-body text-sm text-brand-cream/60 leading-relaxed mb-6 max-w-[220px]">
            Premium nail care and custom nail designs in Nigeria.
          </p>
          <div className="flex items-center gap-4">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-brand-cream/60 hover:text-brand-gold transition-colors duration-150">
              <Instagram className="w-5 h-5" />
            </a>
            <a href={waLink} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="text-brand-cream/60 hover:text-brand-gold transition-colors duration-150">
              <MessageCircle className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Links */}
        <div>
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-cream/30 mb-5">Navigate</p>
          <ul className="space-y-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="font-body text-sm text-brand-cream/60 hover:text-brand-gold transition-colors duration-150">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-cream/30 mb-5">Contact</p>
          <ul className="space-y-3">
            <li>
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="font-body text-sm text-brand-cream/60 hover:text-brand-gold transition-colors duration-150 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 flex-shrink-0" />
                WhatsApp Us
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 flex-shrink-0 text-brand-cream/60 mt-0.5" />
              <span className="font-body text-sm text-brand-cream/60">Nigeria</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-body text-xs text-brand-cream/40">© {year} Lawluxe Nails. All rights reserved.</p>
          <p className="font-body text-xs text-brand-cream/40">Built with care in Nigeria 🇳🇬</p>
        </div>
      </div>
    </footer>
  )
}
```

---

## TASK 7 — Update `app/(public)/layout.tsx`

Replace the placeholder with the full implementation:

```typescript
// app/(public)/layout.tsx
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="pt-16">{children}</main>
      <Footer />
    </>
  )
}
```

After saving, visit `localhost:3000` and confirm the page still loads (even if blank). The cream background should still be visible.

---

## TASK 8 — Build all shared components

### `components/shared/CollageImageBlock.tsx`

Two overlapping div placeholders with offset and rotation. No images — placeholders only until Phase 5.

```typescript
// components/shared/CollageImageBlock.tsx
export default function CollageImageBlock() {
  return (
    <div className="relative w-full h-[480px] md:h-[560px]">
      {/* Gold accent square — decorative */}
      <div className="absolute bottom-[-12px] left-[-12px] w-20 h-20 rounded-sm bg-brand-gold/20" style={{ zIndex: -1 }} />

      {/* Back image placeholder — rotated */}
      <div className="absolute top-0 left-0 w-[75%] h-[85%] rounded-lg overflow-hidden shadow-sm bg-gray-200 rotate-[-3deg] z-0 flex items-center justify-center">
        <span className="font-body text-xs text-gray-400">Nail detail</span>
      </div>

      {/* Front image placeholder — on top */}
      <div className="absolute bottom-0 right-0 w-[70%] h-[80%] rounded-lg overflow-hidden shadow-md bg-gray-100 z-10 flex items-center justify-center">
        <span className="font-body text-xs text-gray-400">Finished nails</span>
      </div>
    </div>
  )
}
```

### `components/shared/StarRating.tsx`

```typescript
// components/shared/StarRating.tsx
import { cn } from '@/lib/utils'

function StarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={cn('w-4 h-4', className)} fill="#C9A96E" aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  )
}

export default function StarRating({
  count = 5,
  size,
}: {
  count?: number
  size?: string
}) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: count }).map((_, i) => (
        <StarIcon key={i} className={size} />
      ))}
    </div>
  )
}
```

### `components/shared/SpecialistCard.tsx`

```typescript
// components/shared/SpecialistCard.tsx
import { getInitials } from '@/lib/utils'
import type { Specialist } from '@/types'

export default function SpecialistCard({ specialist }: { specialist: Specialist }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 mb-4 flex items-center justify-center">
        {specialist.photo_url ? (
          <img
            src={specialist.photo_url}
            alt={`${specialist.name} — ${specialist.role}`}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <span className="font-display text-3xl text-gray-300">
            {getInitials(specialist.name)}
          </span>
        )}
      </div>
      <p className="font-display text-base font-medium text-brand-navy">{specialist.name}</p>
      <p className="font-body text-sm text-gray-400 mt-0.5">{specialist.role}</p>
    </div>
  )
}
```

### `components/shared/TestimonialCard.tsx`

```typescript
// components/shared/TestimonialCard.tsx
import { getInitials, truncate } from '@/lib/utils'
import type { Testimonial } from '@/types'
import StarRating from './StarRating'

export default function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 flex flex-col gap-4">
      <StarRating />
      <p className="font-body text-sm text-brand-navy leading-relaxed italic line-clamp-4 flex-1">
        &ldquo;{truncate(testimonial.quote, 200)}&rdquo;
      </p>
      <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
        <div className="w-8 h-8 rounded-full bg-brand-gold/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {testimonial.avatar_url ? (
            <img src={testimonial.avatar_url} alt={testimonial.customer_name} className="w-full h-full object-cover" />
          ) : (
            <span className="font-body text-xs font-medium text-brand-gold-dark">
              {getInitials(testimonial.customer_name)}
            </span>
          )}
        </div>
        <div>
          <p className="font-body text-sm font-medium text-brand-navy">{testimonial.customer_name}</p>
          {testimonial.location && (
            <p className="font-body text-xs text-gray-400">{testimonial.location}</p>
          )}
        </div>
      </div>
    </div>
  )
}
```

---

## TASK 9 — Build all homepage section components

Build each component completely. After building all of them, assemble the homepage in Task 10.

### `components/home/HeroSection.tsx`

```typescript
// components/home/HeroSection.tsx
import Link from 'next/link'
import StarRating from '@/components/shared/StarRating'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/types'

interface HeroSectionProps {
  featuredProduct?: Product | null
}

export default function HeroSection({ featuredProduct }: HeroSectionProps) {
  return (
    <section className="pt-32 pb-20 bg-brand-cream" aria-label="Hero">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* LEFT — Text column */}
          <div className="animate-fade-in-up">
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-4">
              Premium Nail Care · Nigeria
            </p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-brand-navy leading-[1.1] tracking-tight mb-6">
              Elevate Your Nails With Pure, Natural Elegance
            </h1>
            <p className="font-body text-base lg:text-lg text-gray-500 leading-relaxed mb-8 max-w-md">
              At Lawluxe, nail care is more than polish — it&apos;s an experience. We blend natural products, expert techniques, and trend-driven artistry to give your nails a flawless, lasting glow.
            </p>

            <div className="flex items-center gap-4 flex-wrap mb-10">
              <Link href="/booking" className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]">
                Book Appointment
              </Link>
              <Link href="/shop" className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base rounded-md bg-transparent text-brand-navy font-body font-medium tracking-wide border border-brand-gold transition-all duration-150 hover:bg-brand-gold hover:text-brand-navy active:scale-[0.98]">
                Shop Now
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <StarRating />
              <span className="font-body text-sm font-medium text-brand-navy">5.0</span>
              <span className="text-gray-300" aria-hidden="true">·</span>
              <Link href="/gallery" className="font-body text-sm text-gray-400 hover:text-brand-gold transition-colors duration-150 underline underline-offset-2 decoration-transparent hover:decoration-brand-gold">
                See Reviews
              </Link>
            </div>
          </div>

          {/* RIGHT — Image column */}
          <div className="relative">
            {/* Hero image placeholder — replaced with real image in Phase 5 */}
            <div className="relative aspect-[4/5] rounded-lg overflow-hidden shadow-md bg-gray-100 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-brand-gold/20 flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl" aria-hidden="true">💅</span>
                </div>
                <p className="font-body text-xs text-gray-400">Hero image coming soon</p>
              </div>
            </div>

            {/* Featured product mini-card */}
            {featuredProduct && (
              <Link
                href={`/shop/${featuredProduct.slug}`}
                className="mt-4 bg-white rounded-lg border border-gray-200 shadow-sm flex items-center gap-3 p-3 max-w-[220px] hover:shadow-md transition-shadow duration-150 block"
              >
                <div className="w-12 h-14 rounded-md overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center">
                  {featuredProduct.images[0] ? (
                    <img src={featuredProduct.images[0]} alt={featuredProduct.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-lg" aria-hidden="true">💅</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm font-medium text-brand-navy truncate">{featuredProduct.name}</p>
                  <div className="flex items-center gap-0.5 mt-0.5">
                    <StarRating size="w-3 h-3" />
                    <span className="font-body text-xs text-gray-400 ml-1">(5.0)</span>
                  </div>
                  <p className="font-body text-xs text-brand-gold mt-0.5">{formatPrice(featuredProduct.base_price)}</p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
```

### `components/home/FeaturesStrip.tsx`

```typescript
// components/home/FeaturesStrip.tsx
import { MapPin, Sparkles, Palette } from 'lucide-react'

const features = [
  { icon: MapPin,    title: 'Convenient Location',   desc: 'Visit us in a welcoming space designed for nail care and relaxation.' },
  { icon: Sparkles,  title: 'Expert Nail Artists',    desc: 'Skilled professionals who perfect every detail, from shaping to finishing.' },
  { icon: Palette,   title: 'Creative Nail Designs',  desc: 'Classic styles or bold art — we craft looks that match your personality.' },
]

export default function FeaturesStrip() {
  return (
    <section className="py-14 bg-brand-navy" aria-label="Features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x md:divide-white/10">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center px-8">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-brand-gold" />
              </div>
              <h3 className="font-display text-lg font-medium text-brand-cream mb-2">{title}</h3>
              <p className="font-body text-sm text-brand-cream/60 leading-relaxed max-w-[200px]">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

### `components/home/AboutSection.tsx`

```typescript
// components/home/AboutSection.tsx
import Link from 'next/link'
import CollageImageBlock from '@/components/shared/CollageImageBlock'

export default function AboutSection() {
  return (
    <section className="py-20 bg-brand-cream overflow-hidden" aria-label="About Lawluxe">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <CollageImageBlock />
          <div>
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-3">About Lawluxe</p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-brand-navy leading-tight mb-5">
              Nails That Shine With Expert Care And True Artistic Creativity
            </h2>
            <p className="font-body text-base text-gray-500 leading-relaxed mb-4">
              Your nails deserve the best. At Lawluxe, every manicure and pedicure is performed with precision, using high-quality products that strengthen and protect.
            </p>
            <p className="font-body text-base text-gray-500 leading-relaxed mb-8">
              Whether you prefer a clean, natural finish or a statement-making design, our team ensures your nails stay beautiful, healthy, and strong.
            </p>
            <Link href="/about" className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm rounded-md bg-transparent text-brand-navy font-body font-medium tracking-wide border border-brand-gold transition-all duration-150 hover:bg-brand-gold hover:text-brand-navy active:scale-[0.98]">
              More About Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
```

### `components/home/ServicesSection.tsx`

```typescript
// components/home/ServicesSection.tsx
import { Sparkles, Droplets, Scissors, Crown } from 'lucide-react'

const services = [
  { icon: Sparkles, name: 'Manicure',    desc: 'Classic to luxury manicures that keep your hands looking polished and refined.' },
  { icon: Droplets, name: 'Pedicure',    desc: 'Relaxing pedicure treatments that leave your feet soft, clean, and beautiful.' },
  { icon: Scissors, name: 'Wig Revamp',  desc: 'Professional wig restoration and styling to bring your hairpiece back to life.' },
  { icon: Crown,    name: 'Wigging',     desc: 'Expert wig installation and customisation for a natural, seamless look.' },
]

export default function ServicesSection() {
  return (
    <section className="py-16 bg-white" aria-label="Our Services">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">Nail Care Services</p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-12">
          Beautiful Nails, Crafted With Care And Style
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {services.map(({ icon: Icon, name, desc }) => (
            <div key={name} className="bg-brand-cream rounded-lg p-6 text-center transition-all duration-150 hover:shadow-hover hover:-translate-y-1">
              <div className="w-12 h-12 rounded-full bg-brand-navy flex items-center justify-center mx-auto mb-4">
                <Icon className="w-5 h-5 text-brand-gold" />
              </div>
              <h3 className="font-display text-lg font-medium text-brand-navy mb-2">{name}</h3>
              <p className="font-body text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

### `components/home/PricingTable.tsx`

Static prices — no DB fetch needed at this stage. Prices will be made dynamic in Phase 4 via the admin pricing panel.

```typescript
// components/home/PricingTable.tsx
import { formatPrice } from '@/lib/utils'

const pricingData = [
  {
    category: 'Manicure',
    emoji: '✨',
    items: [
      { name: 'Classic Manicure',    price: 8000  },
      { name: 'Organic Manicure',    price: 10000 },
      { name: 'Gel Polish Manicure', price: 12000 },
      { name: 'Lux Spa Manicure',    price: 15000 },
      { name: 'French Manicure',     price: 11000 },
    ],
  },
  {
    category: 'Pedicure',
    emoji: '💅',
    items: [
      { name: 'Classic Pedicure',           price: 10000 },
      { name: 'Organic Pedicure',           price: 12000 },
      { name: 'Gel Polish Pedicure',        price: 14000 },
      { name: 'Lux Spa Pedicure',           price: 18000 },
      { name: 'Deluxe Hot Stone Pedicure',  price: 20000 },
    ],
  },
]

export default function PricingTable() {
  return (
    <section className="py-16 lg:py-20 bg-white" aria-label="Price Guide">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">Pricing Plan</p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-2">Price Guide</h2>
        <p className="font-body text-sm text-gray-400 text-center mb-12">Simple pricing for nails you&apos;ll love to show off.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {pricingData.map((col) => (
            <div key={col.category}>
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                <div className="w-16 h-16 rounded-md bg-brand-gold/10 flex-shrink-0 flex items-center justify-center">
                  <span className="text-2xl" aria-hidden="true">{col.emoji}</span>
                </div>
                <h3 className="font-display text-xl font-medium text-brand-navy">{col.category}</h3>
              </div>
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

### `components/home/FeaturedProducts.tsx`

Returns `null` if no products. Uses `<img>` for Cloudinary URLs.

```typescript
// components/home/FeaturedProducts.tsx
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/types'

function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/shop/${product.slug}`} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden transition-all duration-150 hover:shadow-hover hover:-translate-y-1 group block">
      <div className="relative aspect-square overflow-hidden rounded-t-lg bg-gray-100">
        {product.images[0] ? (
          <img src={product.images[0]} alt={`${product.name} — nail design`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl" aria-hidden="true">💅</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge variant={product.category as 'press-on' | 'service' | 'custom' | 'kit'}>{product.category}</Badge>
        </div>
      </div>
      <div className="p-5">
        <p className="font-display text-lg font-medium text-brand-navy leading-tight line-clamp-2">{product.name}</p>
        <p className="font-display text-base text-brand-gold mt-1">From {formatPrice(product.base_price)}</p>
      </div>
    </Link>
  )
}

export default function FeaturedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null

  return (
    <section className="py-20 bg-brand-cream" aria-label="Featured Products">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">Our Products</p>
            <h2 className="font-display text-3xl font-medium text-brand-navy">Luxe Nail Products</h2>
          </div>
          <Link href="/shop" className="hidden sm:flex items-center gap-1 font-body text-sm font-medium text-brand-navy hover:text-brand-gold transition-colors duration-150">
            View All Products <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        <div className="sm:hidden text-center mt-8">
          <Link href="/shop" className="font-body text-sm font-medium text-brand-navy hover:text-brand-gold transition-colors duration-150 inline-flex items-center gap-1">
            View All Products <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
```

### `components/home/GalleryTeaser.tsx`

Shows skeleton placeholders when empty — does NOT return null.

```typescript
// components/home/GalleryTeaser.tsx
import Link from 'next/link'
import type { GalleryImage } from '@/types'

export default function GalleryTeaser({ images }: { images: GalleryImage[] }) {
  return (
    <section className="py-20 bg-white" aria-label="Nail Gallery">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">Nail Gallery</p>
            <h2 className="font-display text-3xl font-medium text-brand-navy mb-4">Explore Our Luxe Nail Gallery</h2>
            <p className="font-body text-base text-gray-500 leading-relaxed mb-8 max-w-md">
              Browse our gallery of polished looks and artistic nail designs — your next Lawluxe style starts here.
            </p>
            <Link href="/gallery" className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm rounded-md bg-transparent text-brand-navy font-body font-medium tracking-wide border border-brand-gold transition-all duration-150 hover:bg-brand-gold hover:text-brand-navy active:scale-[0.98]">
              View Gallery
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {images.length > 0
              ? images.slice(0, 4).map((img, i) => (
                  <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <img src={img.cloudinary_url} alt={img.caption ?? `Nail art gallery image ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))
              : Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-lg skeleton" aria-hidden="true" />
                ))
            }
          </div>
        </div>
      </div>
    </section>
  )
}
```

### `components/home/SpecialistsSection.tsx`

Returns `null` if empty.

```typescript
// components/home/SpecialistsSection.tsx
import SpecialistCard from '@/components/shared/SpecialistCard'
import type { Specialist } from '@/types'

export default function SpecialistsSection({ specialists }: { specialists: Specialist[] }) {
  if (!specialists.length) return null

  return (
    <section className="py-20 bg-brand-cream" aria-label="Our Specialists">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">Our Specialists</p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-3">Our Nail Specialists</h2>
        <p className="font-body text-sm text-gray-400 text-center max-w-xl mx-auto mb-12">
          The Lawluxe team is passionate about nails. From classic manicures to advanced nail art, our specialists combine creativity, technique, and care to deliver flawless results.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {specialists.map((s) => <SpecialistCard key={s.id} specialist={s} />)}
        </div>
      </div>
    </section>
  )
}
```

### `components/home/TestimonialsSection.tsx`

Returns `null` if empty.

```typescript
// components/home/TestimonialsSection.tsx
import TestimonialCard from '@/components/shared/TestimonialCard'
import type { Testimonial } from '@/types'

export default function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  if (!testimonials.length) return null

  return (
    <section className="py-20 bg-white" aria-label="Testimonials">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">Testimonials</p>
        <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-12">What Our Clients Say</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t) => <TestimonialCard key={t.id} testimonial={t} />)}
        </div>
      </div>
    </section>
  )
}
```

---

## TASK 10 — Assemble `app/(public)/page.tsx`

**First: confirm `app/page.tsx` does not exist. Delete it if it does.**

Then write the homepage:

```typescript
// app/(public)/page.tsx
import { getFeaturedProducts, getGalleryImages, getSpecialists, getTestimonials } from '@/lib/supabase'
import HeroSection         from '@/components/home/HeroSection'
import FeaturesStrip       from '@/components/home/FeaturesStrip'
import AboutSection        from '@/components/home/AboutSection'
import ServicesSection     from '@/components/home/ServicesSection'
import PricingTable        from '@/components/home/PricingTable'
import FeaturedProducts    from '@/components/home/FeaturedProducts'
import GalleryTeaser       from '@/components/home/GalleryTeaser'
import SpecialistsSection  from '@/components/home/SpecialistsSection'
import TestimonialsSection from '@/components/home/TestimonialsSection'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title:       'Lawluxe Nails — Luxury Custom Nails',
  description: 'Premium nail care and custom nail designs in Nigeria. Book an appointment or shop press-on nails.',
}

export default async function HomePage() {
  const [featuredProducts, galleryImages, specialists, testimonials] =
    await Promise.allSettled([
      getFeaturedProducts(),
      getGalleryImages(4),
      getSpecialists(),
      getTestimonials(),
    ])

  return (
    <>
      <HeroSection
        featuredProduct={
          featuredProducts.status === 'fulfilled' && featuredProducts.value.length > 0
            ? featuredProducts.value[0]
            : null
        }
      />
      <FeaturesStrip />
      <AboutSection />
      <ServicesSection />
      <PricingTable />
      <FeaturedProducts
        products={featuredProducts.status === 'fulfilled' ? featuredProducts.value : []}
      />
      <GalleryTeaser
        images={galleryImages.status === 'fulfilled' ? galleryImages.value : []}
      />
      <SpecialistsSection
        specialists={specialists.status === 'fulfilled' ? specialists.value : []}
      />
      <TestimonialsSection
        testimonials={testimonials.status === 'fulfilled' ? testimonials.value : []}
      />
    </>
  )
}
```

**After saving, open `localhost:3000` and confirm:**
- The page is no longer blank
- Cream background is visible throughout
- All sections are visible when scrolling
- The navy Features Strip and navy Footer appear correctly
- No console errors

Do not continue to Task 11 until the homepage renders.

---

## TASK 11 — Build `components/shop/ProductCard.tsx`

```typescript
// components/shop/ProductCard.tsx
import Link from 'next/link'
import Badge from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/types'

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/shop/${product.slug}`} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden transition-all duration-150 hover:shadow-hover hover:-translate-y-1 group block">
      <div className="relative aspect-square overflow-hidden rounded-t-lg bg-gray-100">
        {product.images[0] ? (
          <img src={product.images[0]} alt={`${product.name} — nail design`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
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
```

---

## TASK 12 — Build `components/shop/CategoryFilter.tsx`

This is a `'use client'` component and uses `useSearchParams()`. It will be wrapped in `<Suspense>` on the shop page.

```typescript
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
```

---

## TASK 13 — Build `app/(public)/shop/page.tsx`

Note: `searchParams` is a Promise in Next.js 15 — must be awaited.

```typescript
// app/(public)/shop/page.tsx
import { Suspense } from 'react'
import { getProducts } from '@/lib/supabase'
import CategoryFilter from '@/components/shop/CategoryFilter'
import ProductCard    from '@/components/shop/ProductCard'
import type { Metadata } from 'next'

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
```

---

## TASK 14 — Build `components/shop/CustomisationPicker.tsx`

Client component. Manages selected options in local state and updates the total price dynamically.

```typescript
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
```

---

## TASK 15 — Build `app/(public)/shop/[slug]/page.tsx`

Note: `params` is a Promise in Next.js 15 — must be awaited.

```typescript
// app/(public)/shop/[slug]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProductBySlug, getProducts } from '@/lib/supabase'
import CustomisationPicker from '@/components/shop/CustomisationPicker'
import ProductCard         from '@/components/shop/ProductCard'
import Badge               from '@/components/ui/Badge'
import { formatPrice }     from '@/lib/utils'
import type { Metadata }   from 'next'

interface Props { params: Promise<{ slug: string }> }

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="font-body text-sm text-gray-400" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand-navy transition-colors duration-150">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/shop" className="hover:text-brand-navy transition-colors duration-150">Shop</Link>
          <span className="mx-2">/</span>
          <span className="text-brand-navy">{product.name}</span>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-[55%_45%] gap-12 items-start">

          {/* Left — Images */}
          <div>
            <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-gray-100 shadow-sm">
              {product.images[0] ? (
                <img src={product.images[0]} alt={`${product.name} — main product image`} className="w-full h-full object-cover" />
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
                    <img src={img} alt={`${product.name} view ${i + 2}`} className="w-full h-full object-cover" />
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
```

---

## TASK 16 — Build cart components

### `components/cart/CartItem.tsx`

```typescript
// components/cart/CartItem.tsx
'use client'

import { Trash2 } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import type { CartItem as CartItemType } from '@/types'

export default function CartItem({ item }: { item: CartItemType }) {
  const { removeItem, updateQuantity } = useCartStore()

  const optionsSummary = Object.entries(item.selectedOptions)
    .map(([k, v]) => `${k}: ${v}`)
    .join(' · ')

  return (
    <div className="flex gap-4 py-5 border-b border-gray-200 last:border-b-0">
      <div className="relative w-16 h-20 rounded-md overflow-hidden flex-shrink-0 bg-gray-100">
        {item.product.images[0] ? (
          <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-xl" aria-hidden="true">💅</span>
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-display text-base font-medium text-brand-navy leading-tight">{item.product.name}</p>
        {optionsSummary && <p className="font-body text-xs text-gray-400 mt-0.5">{optionsSummary}</p>}
        <div className="flex items-center gap-2 mt-3">
          <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} aria-label="Decrease quantity" className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center font-body text-sm text-gray-500 hover:border-brand-gold hover:text-brand-navy transition-colors duration-150">−</button>
          <span className="font-body text-sm font-medium text-brand-navy w-6 text-center">{item.quantity}</span>
          <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} aria-label="Increase quantity" className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center font-body text-sm text-gray-500 hover:border-brand-gold hover:text-brand-navy transition-colors duration-150">+</button>
          <button onClick={() => removeItem(item.product.id)} aria-label={`Remove ${item.product.name}`} className="ml-3 text-gray-400 hover:text-red-500 transition-colors duration-150">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="font-display text-base font-medium text-brand-navy flex-shrink-0">
        {formatPrice(item.unitPrice * item.quantity)}
      </p>
    </div>
  )
}
```

### `components/cart/WhatsAppButton.tsx`

```typescript
// components/cart/WhatsAppButton.tsx
'use client'

import { useState } from 'react'
import { useCartStore } from '@/store/cart'
import { buildWhatsAppURL } from '@/lib/whatsapp'

interface Props {
  customerName:  string
  customerPhone: string
  onValidate:    () => boolean
}

export default function WhatsAppButton({ customerName, customerPhone, onValidate }: Props) {
  const { items, total, clearCart } = useCartStore()
  const [loading, setLoading] = useState(false)

  async function handleSendOrder() {
    if (!onValidate()) return
    if (!items.length) return

    setLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          customer_name:  customerName,
          customer_phone: customerPhone,
          items,
          total_price: total(),
        }),
      })

      if (!res.ok) throw new Error('Failed to save order')
      const { orderNumber } = await res.json()

      const url = buildWhatsAppURL({
        items,
        totalPrice:    total(),
        customerName,
        customerPhone,
        orderNumber,
      })

      window.open(url, '_blank', 'noopener,noreferrer')
      clearCart()
    } catch (err) {
      console.error('Order error:', err)
      alert('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={handleSendOrder}
        disabled={loading || !items.length}
        className="w-full flex items-center justify-center gap-3 px-8 py-4 rounded-md bg-[#25D366] text-white font-body text-base font-medium transition-all duration-150 hover:bg-[#1DA851] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current flex-shrink-0" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        {loading ? 'Sending…' : 'Send Order via WhatsApp'}
      </button>
      <p className="text-center font-body text-xs text-gray-400 mt-2">
        Your order will be sent to Lawluxe Nails on WhatsApp
      </p>
    </div>
  )
}
```

---

## TASK 17 — Build `app/(public)/cart/page.tsx`

```typescript
// app/(public)/cart/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import CartItem       from '@/components/cart/CartItem'
import WhatsAppButton from '@/components/cart/WhatsAppButton'
import Input          from '@/components/ui/Input'
import { formatPrice } from '@/lib/utils'

export default function CartPage() {
  const { items, total } = useCartStore()
  const [name,       setName]       = useState('')
  const [phone,      setPhone]      = useState('')
  const [nameError,  setNameError]  = useState('')
  const [phoneError, setPhoneError] = useState('')

  function validate(): boolean {
    let valid = true
    if (!name.trim())  { setNameError('Please enter your name');         valid = false } else { setNameError('') }
    if (!phone.trim()) { setPhoneError('Please enter your phone number'); valid = false } else { setPhoneError('') }
    return valid
  }

  if (!items.length) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-20 px-4">
        <ShoppingBag className="w-16 h-16 text-gray-300 mb-6" aria-hidden="true" />
        <h1 className="font-display text-2xl font-medium text-brand-navy mb-2">Your cart is empty</h1>
        <p className="font-body text-sm text-gray-400 mb-8">Add some products and come back here.</p>
        <Link href="/shop" className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light">
          Browse Shop
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-brand-navy mb-10">Your Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 items-start">

          {/* Cart items */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            {items.map((item) => (
              <CartItem
                key={`${item.product.id}-${JSON.stringify(item.selectedOptions)}`}
                item={item}
              />
            ))}
          </div>

          {/* Order summary — sticky */}
          <div className="sticky top-[80px]">
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <h2 className="font-display text-xl font-medium text-brand-navy mb-5">Order Summary</h2>

              <div className="flex items-center justify-between py-4 border-b border-gray-200 mb-5">
                <span className="font-body text-sm text-gray-500">Subtotal</span>
                <span className="font-display text-lg font-medium text-brand-navy">{formatPrice(total())}</span>
              </div>

              <div className="space-y-4 mb-6">
                <Input
                  id="customer-name"
                  label="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Amara Johnson"
                  required
                  error={nameError}
                />
                <Input
                  id="customer-phone"
                  label="Phone Number"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  required
                  error={phoneError}
                  helper="Include your country code"
                />
              </div>

              <WhatsAppButton
                customerName={name}
                customerPhone={phone}
                onValidate={validate}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

---

## TASK 18 — Build `app/api/orders/route.ts`

```typescript
// app/api/orders/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function POST(request: Request) {
  try {
    const payload = await request.json()

    if (!payload.customer_name || !payload.customer_phone || !payload.items?.length) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    const { count } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })

    const orderNumber = `LLN-${String((count ?? 0) + 1).padStart(5, '0')}`

    const { error } = await supabase.from('orders').insert({
      order_number:   orderNumber,
      customer_name:  payload.customer_name,
      customer_phone: payload.customer_phone,
      items:          payload.items,
      total_price:    payload.total_price,
      status:         'pending',
    })

    if (error) throw error

    return Response.json({ orderNumber }, { status: 201 })
  } catch (err) {
    console.error('POST /api/orders:', err)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return Response.json(data)
  } catch (err) {
    console.error('GET /api/orders:', err)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

---

## TASK 19 — Build stub pages for remaining public routes

These prevent 404 errors on nav links. Full implementations come in Phase 3.

```typescript
// app/(public)/about/page.tsx
export default function AboutPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-cream">
      <div className="text-center">
        <p className="font-display text-2xl text-brand-navy mb-2">About Lawluxe Nails</p>
        <p className="font-body text-sm text-gray-400">Coming in Phase 3</p>
      </div>
    </div>
  )
}
```

```typescript
// app/(public)/gallery/page.tsx
export default function GalleryPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-cream">
      <div className="text-center">
        <p className="font-display text-2xl text-brand-navy mb-2">Our Gallery</p>
        <p className="font-body text-sm text-gray-400">Coming in Phase 3</p>
      </div>
    </div>
  )
}
```

```typescript
// app/(public)/booking/page.tsx
export default function BookingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-cream">
      <div className="text-center">
        <p className="font-display text-2xl text-brand-navy mb-2">Book a Session</p>
        <p className="font-body text-sm text-gray-400">Coming in Phase 3</p>
      </div>
    </div>
  )
}
```

---

## TASK 20 — TypeScript check and build

```bash
pnpm tsc --noEmit
```

Fix every error before continuing. Common issues:
- Missing `await` on `params` or `searchParams` in page components
- `product.category` cast — use `as 'press-on' | 'service' | 'custom' | 'kit'`
- Components using `useState` / `useEffect` missing `'use client'`
- `<Suspense>` missing around `CategoryFilter`

Once TypeScript passes:

```bash
pnpm run build
```

Fix any build errors. Then commit:

```bash
git add .
git commit -m "feat: Phase 2 — homepage, shop, cart, WhatsApp order flow"
git push origin main
```

---

## PHASE 2 VERIFICATION CHECKLIST

Work through every item. Phase 2 is NOT complete until all are ticked.

### Homepage (`localhost:3000`)
- [ ] Page background is cream `#FAF8F5` throughout
- [ ] "Lawluxe Nails" logo in navbar renders in Playfair Display (serif)
- [ ] Navbar: logo left, nav links centre (desktop), cart icon + "Book Now" right
- [ ] Navbar: hamburger visible on mobile, opens a drawer
- [ ] Hero: large serif headline visible, two CTA buttons side by side, 5 gold stars, "See Reviews" link
- [ ] Hero: right column shows a grey placeholder box (NOT a broken image or video)
- [ ] Features strip: dark navy background with 3 icon blocks
- [ ] About section: two overlapping grey placeholders + text column + "More About Us" button
- [ ] Services: 4 cards on cream background with navy icon circles
- [ ] Price guide: two-column table with Naira prices
- [ ] Featured products: hidden entirely if no products in DB (no error, no empty space)
- [ ] Gallery teaser: 4 skeleton shimmer boxes if no gallery images in DB
- [ ] Specialists: hidden entirely if no specialists in DB
- [ ] Testimonials: hidden entirely if no testimonials in DB
- [ ] Footer: dark navy, 3 columns, copyright bar

### Shop (`localhost:3000/shop`)
- [ ] Page header with "Nail Products & Services" heading renders
- [ ] Category filter tabs are sticky below the navbar
- [ ] Clicking a tab updates the URL (`?category=press-on` etc.)
- [ ] Empty state "No products found" shows when DB has no products
- [ ] If products exist, square cards render with image/placeholder, name, price, badge

### Product Detail (`localhost:3000/shop/[any-valid-slug]`)
- [ ] Breadcrumb shows Home / Shop / Product Name
- [ ] 404 page shown for invalid slugs
- [ ] Customisation options render as pills
- [ ] Selecting an option with a price modifier updates the total price
- [ ] "Add to Cart" increments the navbar cart badge

### Cart (`localhost:3000/cart`)
- [ ] Empty state with "Browse Shop" button when no items
- [ ] Cart items show: image placeholder, name, options, quantity controls, remove button, price
- [ ] Changing quantity updates the subtotal
- [ ] Name + phone validation errors show in red when fields are blank
- [ ] WhatsApp button is disabled when cart is empty
- [ ] Full flow test: add a product → go to cart → fill name + phone → click button → order appears in Supabase `orders` table → WhatsApp opens with pre-filled message → cart clears

### Build
- [ ] `pnpm tsc --noEmit` — zero errors
- [ ] `pnpm run build` — completes successfully
- [ ] Pushed to GitHub, Vercel deploys successfully

---

## PHASE 2 COMPLETE

When every checklist item is ticked, reply with:

> **Phase 2 complete.**
> - Homepage: all 9 sections rendered with cream background and correct typography ✓
> - Shop: product grid + sticky category filter ✓
> - Product detail: customisation picker + dynamic price + add to cart ✓
> - Cart: WhatsApp order flow end to end ✓
> - Build: zero TypeScript errors, deployed to Vercel ✓
>
> Ready to begin Phase 3 — Auth, Booking, Gallery & About.