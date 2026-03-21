# Lawluxe Nails — Implementation Plan
**Version 3.0 — Fresh Start**

---

## Critical Rules (Learned from Previous Failures)

Before any agent touches this project, these rules are non-negotiable:

1. **Next.js 15.x only.** Run `pnpm create next-app@15` — not latest, not 16.x
2. **Tailwind CSS 3.4.x only.** Install `tailwindcss@3.4.17` — never v4
3. **Never use `@apply` in CSS files.** All styles go in `className` props in JSX
4. **Never use `next/image` for local paths that don't exist.** Use `<img>` for Cloudinary URLs, `<div>` placeholders for missing local images
5. **`searchParams` and `params` must be `awaited`** in Next.js 15 App Router pages
6. **`useSearchParams()` requires a `<Suspense>` boundary** around the component using it
7. **Delete `app/page.tsx`** — homepage lives at `app/(public)/page.tsx` only
8. **`app/(public)/layout.tsx` must wrap `<main>` with `pt-16`** to offset the fixed navbar
9. **All components using hooks must have `'use client'` as the first line**
10. **`MallocStackLogging` lines in terminal are macOS noise** — not errors, ignore them

---

## Folder Structure

```
app/
  (public)/               ← Public-facing pages (no auth required)
    layout.tsx            ← Navbar + Footer + pt-16 offset
    page.tsx              ← Homepage (9 sections)
    shop/
      page.tsx            ← Shop listing
      [slug]/
        page.tsx          ← Product detail
    cart/
      page.tsx            ← Cart + WhatsApp order
    booking/
      page.tsx            ← Booking (login required)
    gallery/
      page.tsx            ← Gallery grid
    about/
      page.tsx            ← About page
  (auth)/                 ← Customer auth pages (no navbar/footer)
    layout.tsx            ← Minimal layout
    login/
      page.tsx            ← Customer login
    register/
      page.tsx            ← Customer register

  admin/
    layout.tsx            ← Admin sidebar + session check
    login/
      page.tsx            ← Admin login (separate from customer)
    page.tsx              ← Dashboard
    products/
      page.tsx
    orders/
      page.tsx
    bookings/
      page.tsx
    schedule/
      page.tsx
    pricing/
      page.tsx
    gallery/
      page.tsx
    specialists/
      page.tsx
    testimonials/
      page.tsx

  api/
    auth/
      [...nextauth]/
        route.ts          ← NextAuth handler (handles both customer + admin)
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
    upload/
      route.ts
    register/
      route.ts            ← Customer registration endpoint

  layout.tsx              ← Root layout (fonts + globals.css only)
  globals.css

components/
  ui/
    Button.tsx
    Input.tsx
    Badge.tsx
    Spinner.tsx
    Modal.tsx
  layout/
    Navbar.tsx            ← 'use client' — scroll + cart count + mobile drawer
    Footer.tsx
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
    CategoryFilter.tsx    ← 'use client' — useSearchParams
    CustomisationPicker.tsx  ← 'use client'
  cart/
    CartItem.tsx          ← 'use client'
    WhatsAppButton.tsx    ← 'use client'
  booking/
    BookingForm.tsx       ← 'use client'
    SlotPicker.tsx        ← 'use client'
  gallery/
    GalleryGrid.tsx       ← 'use client' (lightbox)
  shared/
    CollageImageBlock.tsx
    SpecialistCard.tsx
    TestimonialCard.tsx
    StarRating.tsx
  admin/
    AdminSidebar.tsx      ← 'use client'
    DataTable.tsx
    ImageUploader.tsx     ← 'use client'
    ProductForm.tsx       ← 'use client'
    BookingStatusBadge.tsx
    OrderStatusBadge.tsx

lib/
  supabase.ts             ← Client-side Supabase (anon key)
  supabase-server.ts      ← Server-side Supabase (service role key)
  auth.ts                 ← NextAuth options (customer + admin providers)
  cloudinary.ts           ← Cloudinary SDK config + signed upload
  whatsapp.ts             ← buildWhatsAppURL()
  utils.ts                ← cn(), formatPrice(), truncate(), getInitials(), generateSlug()

store/
  cart.ts                 ← Zustand store + localStorage persist

types/
  index.ts                ← All TypeScript interfaces

middleware.ts             ← Protects /admin/* routes only
next.config.ts
tailwind.config.ts
postcss.config.js         ← MUST be .js not .mjs
```

---

## Phase 1 — Foundation Setup

**Goal:** Project runs at localhost:3000, Supabase tables exist, admin auth works, Vercel is live.

### Tasks

**1.1 Scaffold**
```bash
pnpm create next-app@15 . \
  --typescript --tailwind --app \
  --src-dir=false --import-alias="@/*" --no-git
```
Confirm `package.json` shows `"next": "^15.x.x"`.

**1.2 Install dependencies**
```bash
pnpm add @supabase/supabase-js next-auth@4 zustand cloudinary lucide-react yet-another-react-lightbox bcryptjs
pnpm add -D @types/bcryptjs
```

**1.3 Fix Tailwind to v3**
```bash
pnpm remove tailwindcss @tailwindcss/postcss
pnpm add -D tailwindcss@3.4.17 postcss autoprefixer
```

Create `postcss.config.js` (`.js` not `.mjs`):
```js
module.exports = {
  plugins: { tailwindcss: {}, autoprefixer: {} }
}
```
Delete `postcss.config.mjs` if it exists.

**1.4 Write `tailwind.config.ts`** — see Section: Tailwind Config

**1.5 Write `app/globals.css`** — see Section: Global CSS

**1.6 Write `app/layout.tsx`** — root layout with Playfair Display + DM Sans font variables

**1.7 Write `types/index.ts`** — all interfaces

**1.8 Write all `lib/` files** — utils, supabase, supabase-server, auth, cloudinary, whatsapp

**1.9 Write `store/cart.ts`** — Zustand with localStorage persist

**1.10 Write `middleware.ts`** — protects `/admin/*` only (NOT `/booking`)

**1.11 Build the folder structure** — create all placeholder files

**1.12 Wire NextAuth**
- `app/api/auth/[...nextauth]/route.ts`
- Two providers: `customer` credentials + `admin` credentials
- Customer checks `customers` table, admin checks `admin_users` table

**1.13 Build admin login page** (`app/admin/login/page.tsx`)

**1.14 Build admin layout** (`app/admin/layout.tsx`) — server component, checks session, redirects to `/admin/login`

**1.15 Write `.env.local`** template

**1.16 First compile check** — `pnpm dev` must start clean with cream background

**1.17 Supabase setup** — run SQL migration, seed admin user

**1.18 Cloudinary setup** — create `lawluxe_products` upload preset with watermark

**1.19 GitHub + Vercel** — push, deploy, set env vars

**Deliverable:** `localhost:3000` loads with cream background. `/admin/login` works. Supabase tables exist. Vercel URL is live.

---

## Phase 2 — Homepage + Shop + Cart

**Goal:** Full homepage, shop, product detail, cart, and WhatsApp order flow working end to end.

### Tasks

**2.1 Build UI primitives**
- `components/ui/Button.tsx` — 3 variants (primary, secondary, ghost), 3 sizes
- `components/ui/Input.tsx` — label, error, helper
- `components/ui/Badge.tsx` — press-on / service / custom / kit variants
- `components/ui/Spinner.tsx`

**2.2 Build layout components**
- `components/layout/Navbar.tsx` (`'use client'`) — fixed, cream bg, scroll shadow, hamburger on mobile, cart count badge
- `components/layout/Footer.tsx` — dark navy, 3 columns
- `app/(public)/layout.tsx` — wraps children with Navbar + `<main className="pt-16">` + Footer

**2.3 Build shared components**
- `components/shared/CollageImageBlock.tsx` — two overlapping `<div>` placeholders (no local images yet)
- `components/shared/SpecialistCard.tsx`
- `components/shared/TestimonialCard.tsx` — always 5 gold stars
- `components/shared/StarRating.tsx`

**2.4 Build homepage sections** (in order, mount each in `page.tsx` before moving to next)
- `HeroSection` — placeholder `<div>` for image, no `next/image` with local paths
- `FeaturesStrip` — static, dark navy
- `AboutSection` — uses `CollageImageBlock`
- `ServicesSection` — 4 static cards
- `PricingTable` — static prices, `<div>` placeholders for thumbnails
- `FeaturedProducts` — `<img>` for Cloudinary URLs, hidden if empty
- `GalleryTeaser` — `<img>` for Cloudinary URLs, skeleton placeholders if empty
- `SpecialistsSection` — hidden if empty
- `TestimonialsSection` — hidden if empty

**2.5 Assemble `app/(public)/page.tsx`**
- Delete `app/page.tsx` first
- `Promise.allSettled` for all data fetches
- Each section gets empty-state fallback

**2.6 Build shop**
- `CategoryFilter` (client) — wrapped in `<Suspense>` on shop page
- `ProductCard` — square `aspect-square` image
- `app/(public)/shop/page.tsx` — `searchParams` must be `await`ed

**2.7 Build product detail**
- `CustomisationPicker` (client) — options update price dynamically
- `app/(public)/shop/[slug]/page.tsx` — `params` must be `await`ed

**2.8 Build cart**
- `CartItem` (client)
- `WhatsAppButton` (client) — validates → saves to Supabase → opens WhatsApp → clears cart
- `app/(public)/cart/page.tsx` (client page)

**2.9 API routes**
- `POST /api/orders` — save order, return order number
- `GET /api/orders` — admin use

**2.10 Build check** — `pnpm tsc --noEmit` then `pnpm run build`

**Deliverable:** Full homepage renders. Shop, product detail, and cart work end to end. WhatsApp order flow completes without errors.

---

## Phase 3 — Auth + Booking + Gallery + About

**Goal:** Customer registration + login working. Booking page protected. Gallery and About pages live.

### Tasks

**3.1 Build customer auth**
- `POST /api/register` — hash password with bcrypt, insert into `customers` table
- `app/(auth)/register/page.tsx` — name, email, password, confirm password form
- `app/(auth)/login/page.tsx` — email, password, redirect to `?next` param after login
- `app/(auth)/layout.tsx` — minimal layout (no navbar/footer)

**3.2 Update NextAuth config**
- Add customer credentials provider: checks `customers` table
- Keep admin credentials provider: checks `admin_users` table
- Use `role` field in JWT to distinguish customer vs admin session

**3.3 Update middleware**
- `/admin/*` → requires admin session
- `/booking` → requires customer session (redirect to `/login?next=/booking`)

**3.4 Build booking page**
- `SlotPicker` (client) — date tabs + time grid
- `BookingForm` (client) — service picker, name, phone, notes
- `app/(public)/booking/page.tsx` — server component checks session, redirects if not authenticated
- `POST /api/bookings` — creates booking, marks slot unavailable (use Supabase transaction)
- `GET /api/slots` — returns available slots

**3.5 Build gallery page**
- `GalleryGrid` (client) — masonry layout, lightbox with `yet-another-react-lightbox`
- `app/(public)/gallery/page.tsx` — fetches all gallery images server-side

**3.6 Build about page**
- Brand story, specialists grid, service cards, CTAs
- `app/(public)/about/page.tsx`

**3.7 Build check and commit**

**Deliverable:** Customer can register, log in, and book an appointment. Guest users are redirected to login when they try to book. Gallery and About pages are live.

---

## Phase 4 — Admin Dashboard

**Goal:** Business owner can manage products, orders, bookings, gallery, specialists, testimonials, and pricing from the admin panel.

### Tasks

**4.1 Build admin shell**
- `AdminSidebar` (client) — fixed left sidebar with nav links, active state, logout
- `app/admin/layout.tsx` — sidebar + topbar + main content area

**4.2 Build Products panel** (`/admin/products`)
- `DataTable` — sortable list of all products
- `ProductForm` (client) — create/edit product with image upload
- `ImageUploader` (client) — calls `GET /api/upload` for signed Cloudinary params, then uploads directly
- `POST /api/products`, `PUT /api/products/[id]`, `DELETE /api/products/[id]`

**4.3 Build Orders panel** (`/admin/orders`)
- Table of all WhatsApp orders, sortable by date/status
- Status dropdown to update: pending → confirmed → completed → cancelled
- `PATCH /api/orders/[id]`

**4.4 Build Schedule panel** (`/admin/schedule`)
- Calendar view of slots
- Create new slots: date, start time, end time, service type (optional)
- Toggle availability
- `POST /api/slots`, `PATCH /api/slots/[id]`, `DELETE /api/slots/[id]`

**4.5 Build Bookings panel** (`/admin/bookings`)
- Table of all customer bookings
- Status updates, customer contact info
- `PATCH /api/bookings/[id]`

**4.6 Build Pricing panel** (`/admin/pricing`)
- Editable price list for manicure and pedicure services
- Stored in `customisation_options` table with `option_type = 'service'`
- Changes reflect immediately on homepage price guide

**4.7 Build Gallery panel** (`/admin/gallery`)
- Upload images (Cloudinary signed upload with watermark preset)
- Add caption, set display order
- Delete images (removes from Cloudinary + DB)
- `POST /api/gallery`, `DELETE /api/gallery/[id]`

**4.8 Build Specialists panel** (`/admin/specialists`)
- Add/edit/delete specialists
- Photo upload via Cloudinary

**4.9 Build Testimonials panel** (`/admin/testimonials`)
- Add/edit/delete/toggle visibility of testimonials

**4.10 Build admin dashboard stats** (`/admin`)
- Total orders (all time + this month)
- Pending bookings count
- Total products count
- Recent 5 orders

**Deliverable:** Admin can manage all business content from the dashboard.

---

## Phase 5 — Polish, SEO, and Launch

**Goal:** Production-ready. All pages optimised. Real images uploaded. Deployed and live.

### Tasks

**5.1 SEO**
- `metadata` object on every page (title, description, openGraph)
- `sitemap.ts` — auto-generated sitemap
- `robots.ts`

**5.2 Real images**
- Business owner uploads real product photos via admin panel
- Business owner uploads gallery images via admin panel
- Hero and About section images updated with real Cloudinary URLs
- `next/image` can be used for any Cloudinary URLs (domain registered in `next.config.ts`)

**5.3 Responsive QA**
- Test all pages at 375px (iPhone SE), 768px (iPad), 1280px (desktop)
- Fix any layout overflows or spacing issues

**5.4 Performance**
- Check Vercel build output for large bundle warnings
- Lazy load `yet-another-react-lightbox` (dynamic import)
- Add `loading="lazy"` to all below-fold images

**5.5 Error handling**
- 404 page (`app/not-found.tsx`) — branded, with link back to home
- Error boundary (`app/error.tsx`) — branded error state
- Loading states (`app/loading.tsx`) — skeleton screens

**5.6 Final build and deploy**
```bash
pnpm run build
git add .
git commit -m "feat: Phase 5 — production ready"
git push origin main
```
Verify Vercel deployment is live and all env vars are set correctly.

**Deliverable:** Site is live, all real content is uploaded, all pages work on mobile and desktop.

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
          '100%': { backgroundPosition:  '200% 0' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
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

html {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

*:focus { outline: none; }
*:focus-visible {
  outline: 2px solid #C9A96E;
  outline-offset: 2px;
}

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
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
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
    const { token } = req.nextauth
    const { pathname } = req.nextUrl

    // Admin routes require admin role
    if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
      if (!token || token.role !== 'admin') {
        return NextResponse.redirect(new URL('/admin/login', req.url))
      }
    }

    // Booking requires any authenticated user (customer or admin)
    if (pathname.startsWith('/booking')) {
      if (!token) {
        return NextResponse.redirect(
          new URL(`/login?next=/booking`, req.url)
        )
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: () => true, // Let the middleware function above handle logic
    },
  }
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
    // Customer provider
    CredentialsProvider({
      id: 'customer',
      name: 'Customer',
      credentials: {
        email:    { label: 'Email',    type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const supabase = createServerSupabaseClient()
        const { data: user } = await supabase
          .from('customers')
          .select('*')
          .eq('email', credentials.email)
          .single()
        if (!user) return null
        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null
        return { id: user.id, email: user.email, name: user.name, role: 'customer' }
      },
    }),
    // Admin provider
    CredentialsProvider({
      id: 'admin',
      name: 'Admin',
      credentials: {
        email:    { label: 'Email',    type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const supabase = createServerSupabaseClient()
        const { data: user } = await supabase
          .from('admin_users')
          .select('*')
          .eq('email', credentials.email)
          .single()
        if (!user) return null
        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null
        return { id: user.id, email: user.email, name: 'Admin', role: 'admin' }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id   = user.id
        token.role = (user as any).role
      }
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
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
}

export default nextConfig
```