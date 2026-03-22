# Lawluxe Nails — Implementation Plan
**Version 4.0 — Updated after Phase 2B + 2C**

---

## Critical Rules (Non-Negotiable)

1. **Next.js 15.x only** — `pnpm create next-app@15`, never `@latest`
2. **Tailwind CSS 3.4.17 only** — never v4, always downgrade after scaffold
3. **Never use `@apply` in CSS** — all styles in JSX `className` props
4. **Never use `next/image` with local paths that don't exist** — use `<img>` for Cloudinary/Unsplash, `<div>` for missing
5. **`searchParams` and `params` must be `await`ed** in Next.js 15 page components
6. **`useSearchParams()` requires `<Suspense>`** around the component that calls it
7. **`app/page.tsx` must not exist** — homepage lives at `app/(public)/page.tsx` only
8. **`app/(public)/layout.tsx` must have `<main className="pt-16">`** — navbar is 64px fixed
9. **`'use client'` must be the first line** of every component using React hooks
10. **`MallocStackLogging` in terminal is macOS noise** — ignore it
11. **Use `pnpm` only** — never npm or yarn
12. **`postcss.config.js` must be `.js` not `.mjs`**

---

## Complete Folder Structure

```
app/
  (public)/
    layout.tsx              ← Navbar + Footer + pt-16
    page.tsx                ← Homepage (9 sections)
    shop/
      page.tsx              ← Shop listing + category filter
      [slug]/
        page.tsx            ← Product detail
    cart/
      page.tsx              ← Cart + WhatsApp order
    booking/
      page.tsx              ← Booking (login required, server component)
    gallery/
      page.tsx              ← Masonry gallery + lightbox
    about/
      page.tsx              ← Brand story + specialists + values
    services/
      page.tsx              ← Services page (DB-driven)   ← NEW
    reviews/
      page.tsx              ← Reviews/testimonials page   ← NEW
    faq/
      page.tsx              ← FAQ accordion page          ← NEW
    location/
      page.tsx              ← Map + address + hours       ← NEW
    pricing/
      page.tsx              ← Full pricing page (DB-driven) ← NEW

  (auth)/
    layout.tsx              ← Minimal centred layout (no nav/footer)
    login/
      page.tsx              ← Customer login
    register/
      page.tsx              ← Customer register

  admin/
    layout.tsx              ← Session check + sidebar shell
    login/
      page.tsx              ← Admin login
    page.tsx                ← Dashboard with stats
    products/
      page.tsx
    orders/
      page.tsx
    bookings/
      page.tsx
    schedule/
      page.tsx
    gallery/
      page.tsx
    specialists/
      page.tsx
    testimonials/
      page.tsx
    services/
      page.tsx              ← NEW
    pricing/
      page.tsx              ← NEW
    faqs/
      page.tsx              ← NEW
    location/
      page.tsx              ← NEW

  api/
    auth/
      [...nextauth]/
        route.ts
    register/
      route.ts              ← Customer registration
    products/
      route.ts
      [id]/route.ts
    orders/
      route.ts
      [id]/route.ts
    bookings/
      route.ts
      [id]/route.ts
    slots/
      route.ts
      [id]/route.ts
    gallery/
      route.ts
      [id]/route.ts
    specialists/
      route.ts
      [id]/route.ts
    testimonials/
      route.ts
      [id]/route.ts
    services/
      route.ts              ← NEW
      [id]/route.ts         ← NEW
    pricing/
      route.ts              ← NEW
      [id]/route.ts         ← NEW
    faqs/
      route.ts              ← NEW
      [id]/route.ts         ← NEW
    location/
      route.ts              ← NEW
    upload/
      route.ts

  layout.tsx                ← Root layout (fonts + globals.css)
  globals.css

components/
  ui/
    Button.tsx
    Input.tsx
    Badge.tsx
    Spinner.tsx
    Modal.tsx
  layout/
    Navbar.tsx              ← 'use client' — scroll, More dropdown, mobile drawer, cart count
    Footer.tsx              ← 4-column dark navy footer
  home/
    HeroSection.tsx
    FeaturesStrip.tsx
    AboutSection.tsx
    ServicesSection.tsx
    PricingTable.tsx
    FeaturedProducts.tsx
    GalleryTeaser.tsx
    SpecialistsSection.tsx
    TestimonialsSection.tsx
  shop/
    ProductCard.tsx
    CategoryFilter.tsx      ← 'use client' + useSearchParams
    CustomisationPicker.tsx ← 'use client'
  cart/
    CartItem.tsx            ← 'use client'
    WhatsAppButton.tsx      ← 'use client'
  booking/
    BookingForm.tsx         ← 'use client'
    SlotPicker.tsx          ← 'use client'
  gallery/
    GalleryGrid.tsx         ← 'use client' (lightbox)
  faq/
    FaqAccordion.tsx        ← 'use client' (accordion open/close)  ← NEW
  shared/
    CollageImageBlock.tsx   ← accepts backSrc/frontSrc props
    SpecialistCard.tsx
    TestimonialCard.tsx
    StarRating.tsx
  admin/
    AdminSidebar.tsx        ← 'use client'
    DataTable.tsx
    ImageUploader.tsx       ← 'use client'
    ProductForm.tsx         ← 'use client'
    BookingStatusBadge.tsx
    OrderStatusBadge.tsx

lib/
  supabase.ts               ← All public read functions (anon key)
  supabase-server.ts        ← Server writes (service role key)
  auth.ts                   ← NextAuth options
  cloudinary.ts             ← Cloudinary SDK + signed upload
  whatsapp.ts               ← buildWhatsAppURL()
  utils.ts                  ← cn, formatPrice, truncate, getInitials, generateSlug, generateReference
  images.ts                 ← All fallback Unsplash image URLs  ← NEW

store/
  cart.ts                   ← Zustand + localStorage persist

types/
  index.ts                  ← All TypeScript interfaces (includes Service, FAQ, ServicePrice, LocationSettings, OpeningHour)

middleware.ts               ← Protects /admin/* and /booking
next.config.ts
tailwind.config.ts
postcss.config.js           ← MUST be .js not .mjs
```

---

## Phase 1 — Foundation ✅ COMPLETE

**Deliverable:** localhost:3000 cream background, `/admin/login` working, 10 Supabase tables created, admin user seeded, Vercel live.

Key files written:
- `tailwind.config.ts`, `postcss.config.js`, `globals.css`, `app/layout.tsx`
- `next.config.ts`, `middleware.ts`, `lib/auth.ts`
- `types/index.ts`, all `lib/` files, `store/cart.ts`
- `app/api/auth/[...nextauth]/route.ts`
- `app/admin/login/page.tsx`, `app/admin/layout.tsx`

---

## Phase 2 — Homepage + Shop + Cart ✅ COMPLETE

**Deliverable:** Full homepage (9 sections), shop with filter, product detail with customisation, cart with WhatsApp order flow working end to end.

Key files written:
- All `components/ui/` primitives
- `components/layout/Navbar.tsx` (expanded in 2C), `components/layout/Footer.tsx` (4-col in 2C)
- All `components/home/` sections
- `components/shared/CollageImageBlock.tsx`, `SpecialistCard.tsx`, `TestimonialCard.tsx`, `StarRating.tsx`
- `app/(public)/layout.tsx`, `app/(public)/page.tsx`
- `app/(public)/shop/page.tsx`, `app/(public)/shop/[slug]/page.tsx`
- `app/(public)/cart/page.tsx`
- `app/api/orders/route.ts`

## Phase 2B — Design Optimisation ✅ COMPLETE

**Deliverable:** Homepage matches reference design, real Unsplash fallback images, layout refinements.

Key files written/updated:
- `lib/images.ts` — central fallback image constants
- Updated: `HeroSection`, `CollageImageBlock`, `PricingTable`, `FeaturedProducts`, `GalleryTeaser`, `SpecialistsSection`, `TestimonialsSection`, `ServicesSection`, `FeaturesStrip`

## Phase 2C — Navbar Expansion + New Pages ✅ COMPLETE

**Deliverable:** 6 new nav pages, expanded navbar with "More" dropdown, 4 new Supabase tables seeded.

Key files written:
- Updated `Navbar.tsx` — primary links, More dropdown, mobile drawer
- Updated `Footer.tsx` — 4-column layout
- `app/(public)/services/page.tsx`
- `app/(public)/reviews/page.tsx`
- `app/(public)/faq/page.tsx` + `components/faq/FaqAccordion.tsx`
- `app/(public)/location/page.tsx`
- `app/(public)/pricing/page.tsx`
- `app/api/services/`, `app/api/faqs/`, `app/api/pricing/`, `app/api/location/` routes
- Admin stub pages: `/admin/services`, `/admin/faqs`, `/admin/pricing`, `/admin/location`
- SQL: `services`, `faqs`, `service_prices`, `location_settings` tables + seed data
- Updated `types/index.ts` with Service, FAQ, ServicePrice, LocationSettings, OpeningHour
- Updated `lib/supabase.ts` with getServices, getFAQs, getServicePrices, getLocationSettings

---

## Phase 3 — Auth + Booking + Gallery + About

**Goal:** Customer register/login working. Booking page fully functional. Gallery with lightbox. About page complete.

### Tasks

**3.1 Build `app/(auth)/layout.tsx`**
- Minimal layout: cream bg, centred card, no navbar/footer

**3.2 Build `app/api/register/route.ts`**
- Hash password (bcrypt, 12 rounds)
- Check duplicate email in `customers` table
- Insert new customer, return `{ ok: true }`

**3.3 Build `app/(auth)/register/page.tsx`**
- Fields: Full Name, Email, Password, Confirm Password
- Client validation: password match, min 8 chars
- On success: auto signIn('customer') → redirect to `/booking`
- On duplicate email: show server error message

**3.4 Build `app/(auth)/login/page.tsx`**
- `useSearchParams` → wrapped in `<Suspense>` at page level
- Reads `?next` param for post-login redirect
- Shows contextual subtitle when `?next=/booking`
- Shows success banner when `?registered=1`
- signIn('customer') → redirect to `next` param

**3.5 Verify auth middleware**
- `/booking` unauthenticated → `/login?next=/booking`
- `/admin/*` without admin role → `/admin/login`
- Confirm middleware.ts matcher covers both patterns

**3.6 Build `app/api/slots/route.ts`**
- GET: returns all available slots from today onwards
- POST: admin only — create new slot

**3.7 Build `app/api/bookings/route.ts`**
- POST: requires session, generates LLX-XXXXX reference, inserts booking, marks slot unavailable
- GET: admin only — returns all bookings with slot data

**3.8 Build `components/booking/SlotPicker.tsx`** (`'use client'`)
- Groups slots by date
- Scrollable date tab row (styled per design system §7.11)
- Time slot grid below active date tab
- Empty state message if no slots available

**3.9 Build `components/booking/BookingForm.tsx`** (`'use client'`)
- Step 1: Service selector (4 radio-style cards)
- Step 2: SlotPicker
- Step 3: Name (pre-filled from session), phone, notes textarea
- Sticky right column: live summary card + Confirm Booking button
- On success: show confirmation screen with LLX-XXXXX + WhatsApp button
- On error: show inline error message

**3.10 Build `app/(public)/booking/page.tsx`** (server component)
- Check session with `getServerSession` → redirect if null
- Fetch available slots from Supabase
- Pass to BookingForm as props

**3.11 Seed appointment slots**
Run SQL to generate slots for the next 14 days (Mon–Sat, 9am–4pm hourly).

**3.12 Build `components/gallery/GalleryGrid.tsx`** (`'use client'`)
- CSS columns masonry: `columns-2 md:columns-3`
- Hover: dark overlay + Eye icon
- Click: open yet-another-react-lightbox
- Empty state message if no images
- `loading="lazy"` on below-fold images

**3.13 Build `app/(public)/gallery/page.tsx`**
- Server: fetch all gallery images
- Render GalleryGrid
- Bottom dark CTA: Book Now

**3.14 Build `app/(public)/about/page.tsx`**
- Page header
- Brand story: CollageImageBlock left, copy + CTAs right
- Services: 4 icon cards
- Specialists: grid from DB (hidden if empty)
- Values: 3 cards (Premium Products, Expert Artistry, Your Satisfaction)
- Dark CTA: Book Now + Shop Products

**3.15 TypeScript check + build**
```bash
pnpm tsc --noEmit
pnpm run build
git add .
git commit -m "feat: Phase 3 — auth, booking, gallery, about"
git push origin main
```

**Deliverable:** Customer can register, login, and book. Gallery has lightbox. About page complete. Build passes.

---

## Phase 4 — Admin Dashboard

**Goal:** Business owner can manage all content from the admin panel.

### Tasks

**4.1 Build `components/admin/AdminSidebar.tsx`** (`'use client'`)
- Fixed left sidebar, w-64, navy bg
- Nav items with Lucide icons and active state
- All links: Dashboard, Products, Orders, Schedule, Bookings, Gallery, Specialists, Testimonials, Services, Pricing, FAQs, Location
- Logout button at bottom

**4.2 Update `app/admin/layout.tsx`**
- Sidebar + main content with ml-64
- Topbar: page title

**4.3 Build Products panel** (`/admin/products`)
- DataTable: all products, sortable
- ProductForm: create/edit — name, slug, category, base price, description, image upload
- ImageUploader: signed Cloudinary upload via GET /api/upload
- DELETE confirmation

**4.4 Build Orders panel** (`/admin/orders`)
- Table: order number, customer, total, status, date
- Status dropdown: pending → confirmed → completed → cancelled
- PATCH /api/orders/[id]

**4.5 Build Schedule panel** (`/admin/schedule`)
- Create slot: date picker, start time, end time, service type (optional)
- List of upcoming slots with availability toggle
- Delete slot
- POST/PATCH/DELETE /api/slots/[id]

**4.6 Build Bookings panel** (`/admin/bookings`)
- Table: reference, customer, service, date/time, status
- Status dropdown
- PATCH /api/bookings/[id]

**4.7 Build Gallery panel** (`/admin/gallery`)
- Upload images via Cloudinary signed upload
- Caption input, display order
- Delete (removes from Cloudinary + DB)
- POST/DELETE /api/gallery/[id]

**4.8 Build Specialists panel** (`/admin/specialists`)
- Add/edit: name, role, photo (Cloudinary upload), display order
- Delete
- POST/PATCH/DELETE /api/specialists/[id]

**4.9 Build Testimonials panel** (`/admin/testimonials`)
- Add/edit: customer name, location, quote, avatar URL
- Visibility toggle
- POST/PATCH/DELETE /api/testimonials/[id]

**4.10 Build Services panel** (`/admin/services`)
- Add/edit: name, description, duration, starting price, image (Cloudinary), visibility, display order
- POST/PATCH/DELETE /api/services/[id]

**4.11 Build Pricing panel** (`/admin/pricing`)
- Grouped by category (Manicure / Pedicure / Wig Revamp / Wigging)
- Inline editable rows: name, price, duration
- Add row per category
- POST/PATCH/DELETE /api/pricing/[id]

**4.12 Build FAQs panel** (`/admin/faqs`)
- Add/edit: question, answer, category dropdown, visibility, display order
- POST/PATCH/DELETE /api/faqs/[id]

**4.13 Build Location panel** (`/admin/location`)
- Single editable form: business name, address, city, state, country, phone, email
- Google Maps embed URL field (with preview)
- Opening hours: day + hours rows, editable
- PATCH /api/location

**4.14 Build Dashboard stats** (`/admin`)
- Total orders (all time + this month)
- Pending bookings count
- Total products count
- Total customers count
- Recent 5 orders table

**Deliverable:** Full admin CRUD for all 12 content types.

---

## Phase 5 — Polish, SEO & Launch

### Tasks

**5.1 SEO**
- `metadata` export on every public page
- `app/sitemap.ts` — auto-generated
- `app/robots.ts`

**5.2 Real images**
- Admin uploads product photos, gallery images, specialist photos via admin panel
- Hero + About collage replaced with real Cloudinary URLs via admin
- `next/image` usable for any Cloudinary URL (domain registered in next.config.ts)

**5.3 Responsive QA**
- Test at 375px, 768px, 1280px
- Fix any overflows

**5.4 Performance**
- Lazy-load GalleryGrid with `dynamic(() => import(...), { ssr: false })`
- `loading="lazy"` on all below-fold images

**5.5 Error pages**
- `app/not-found.tsx` — branded 404
- `app/error.tsx` — branded error boundary
- `app/loading.tsx` — skeleton screen

**5.6 Final deploy**
```bash
pnpm run build
git add .
git commit -m "feat: Phase 5 — production ready"
git push origin main
```

---

## Tailwind Config

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy:         '#1A1A2E',
          'navy-light': '#252540',
          gold:         '#C9A96E',
          'gold-dark':  '#A8843E',
          cream:        '#FAF8F5',
          'cream-dark': '#F0EDE8',
        },
        status: {
          error:   '#C0392B',
          success: '#2D6A4F',
          warning: '#B7791F',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body:    ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        sm:          '0 1px 3px rgba(26,26,46,0.06)',
        md:          '0 4px 16px rgba(26,26,46,0.08)',
        hover:       '0 8px 24px rgba(26,26,46,0.12)',
        'gold-glow': '0 0 0 3px rgba(201,169,110,0.25)',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0'  },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)'    },
        },
      },
      animation: {
        shimmer:      'shimmer 1.5s infinite linear',
        'fade-in-up': 'fadeInUp 0.35s ease-out both',
      },
    },
  },
  plugins: [],
}

export default config
```

---

## Global CSS

```css
/* app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --font-display: 'Playfair Display', Georgia, serif;
  --font-body: 'DM Sans', system-ui, sans-serif;
}

html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }

*:focus { outline: none; }
*:focus-visible { outline: 2px solid #C9A96E; outline-offset: 2px; }

::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #CCC9C2; border-radius: 3px; }

.scrollbar-none::-webkit-scrollbar { display: none; }
.scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }

.skeleton {
  background: linear-gradient(90deg, #E8E6E1 25%, #F0EDE8 50%, #E8E6E1 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite linear;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Root Layout

```typescript
// app/layout.tsx
import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'], variable: '--font-display', display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const dmSans = DM_Sans({
  subsets: ['latin'], variable: '--font-body', display: 'swap',
  weight: ['300', '400', '500'],
})

export const metadata: Metadata = {
  title: 'Lawluxe Nails — Luxury Custom Nails',
  description: 'Premium nail care and custom nail designs in Nigeria.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`}>
      <body className="font-body bg-brand-cream text-brand-navy antialiased">
        {children}
      </body>
    </html>
  )
}
```

---

## Middleware

```typescript
// middleware.ts
import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token    = req.nextauth.token
    const pathname = req.nextUrl.pathname

    if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
      if (!token || token.role !== 'admin') {
        return NextResponse.redirect(new URL('/admin/login', req.url))
      }
    }

    if (pathname.startsWith('/booking')) {
      if (!token) {
        return NextResponse.redirect(new URL('/login?next=/booking', req.url))
      }
    }

    return NextResponse.next()
  },
  { callbacks: { authorized: () => true } },
)

export const config = {
  matcher: ['/admin/:path*', '/booking/:path*'],
}
```

---

## NextAuth Config

```typescript
// lib/auth.ts
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { createServerSupabaseClient } from './supabase-server'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: 'customer', name: 'Customer',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const supabase = createServerSupabaseClient()
        const { data: user } = await supabase
          .from('customers').select('*')
          .eq('email', credentials.email).single()
        if (!user) return null
        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null
        return { id: user.id, email: user.email, name: user.name, role: 'customer' }
      },
    }),
    CredentialsProvider({
      id: 'admin', name: 'Admin',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const supabase = createServerSupabaseClient()
        const { data: user } = await supabase
          .from('admin_users').select('*')
          .eq('email', credentials.email).single()
        if (!user) return null
        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null
        return { id: user.id, email: user.email, name: 'Admin', role: 'admin' }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.id = user.id; token.role = (user as any).role }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id   = token.id
        ;(session.user as any).role = token.role
      }
      return session
    },
  },
}
```

---

## next.config.ts

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com'   },
      { protocol: 'https', hostname: 'images.unsplash.com'  },
    ],
  },
}

export default nextConfig
```

> Note: `images.unsplash.com` added so Unsplash fallback images work with `next/image` in Phase 5.