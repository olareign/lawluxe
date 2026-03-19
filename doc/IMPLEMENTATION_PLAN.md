# Implementation Plan — Lawluxe Nails

**Version:** 2.0  
**Date:** March 2026  
**Stack:** Next.js 14 (App Router) · TypeScript · Supabase · Cloudinary · NextAuth.js · Vercel  
**Estimated timeline:** 5 weeks  

### Changelog — v2.0 (Inspo Update)

| Section | Change |
|---|---|
| §1 Folder Structure | New admin pages: `/admin/specialists`, `/admin/testimonials`. New API routes: `/api/specialists`, `/api/testimonials`. New components: `CollageImageBlock.tsx`, `PricingTable.tsx`, `SpecialistCard.tsx`, `TestimonialCard.tsx`, `FeaturesStrip.tsx`. |
| §4 Phase 2 | Homepage build updated — all new homepage sections built here. |
| §6 Phase 4 | Two new admin panels added: Specialists and Testimonials. |
| §8 DB Migration SQL | Added `specialists` and `testimonials` tables. |

---

## Table of Contents

1. [Project Folder Structure](#1-project-folder-structure)
2. [Environment Variables](#2-environment-variables)
3. [Phase 1 — Foundation & Setup](#3-phase-1--foundation--setup-week-1)
4. [Phase 2 — Customer Shop & Cart](#4-phase-2--customer-shop--cart-week-2)
5. [Phase 3 — Booking, Gallery & Static Pages](#5-phase-3--booking-gallery--static-pages-week-3)
6. [Phase 4 — Admin Dashboard](#6-phase-4--admin-dashboard-week-4)
7. [Phase 5 — Polish, SEO & Launch](#7-phase-5--polish-seo--launch-week-5)
8. [Database Migration SQL](#8-database-migration-sql)
9. [Cloudinary Watermark Setup](#9-cloudinary-watermark-setup)
10. [WhatsApp URL Builder](#10-whatsapp-url-builder)
11. [Definition of Done](#11-definition-of-done)

---

## 1. Project Folder Structure

```
lawluxe-nails/
├── app/
│   ├── (public)/
│   │   ├── layout.tsx                  # Public layout with Navbar + Footer
│   │   ├── page.tsx                    # Homepage
│   │   ├── shop/
│   │   │   ├── page.tsx                # Shop listing with category filter
│   │   │   └── [slug]/
│   │   │       └── page.tsx            # Product detail + customisation picker
│   │   ├── cart/
│   │   │   └── page.tsx                # Cart summary + WhatsApp checkout
│   │   ├── booking/
│   │   │   └── page.tsx                # Slot picker + booking form
│   │   ├── gallery/
│   │   │   └── page.tsx                # Nail inspo gallery grid
│   │   └── about/
│   │       └── page.tsx                # Brand story + contact
│   │
│   ├── admin/
│   │   ├── layout.tsx                  # Admin shell (sidebar + auth guard)
│   │   ├── page.tsx                    # Admin overview / dashboard stats
│   │   ├── products/
│   │   │   └── page.tsx                # Products CRUD panel
│   │   ├── orders/
│   │   │   └── page.tsx                # Orders table + status management
│   │   ├── schedule/
│   │   │   └── page.tsx                # Slot calendar + booking view
│   │   ├── pricing/
│   │   │   └── page.tsx                # Customisation options + price modifiers
│   │   ├── specialists/
│   │   │   └── page.tsx                # Specialists CRUD panel  [new v2.0]
│   │   └── testimonials/
│   │       └── page.tsx                # Testimonials CRUD panel  [new v2.0]
│   │
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts            # NextAuth credentials handler
│   │   ├── products/
│   │   │   └── route.ts                # GET all, POST new
│   │   ├── products/[id]/
│   │   │   └── route.ts                # GET one, PATCH, DELETE
│   │   ├── orders/
│   │   │   └── route.ts                # GET all, POST new
│   │   ├── orders/[id]/
│   │   │   └── route.ts                # PATCH status
│   │   ├── bookings/
│   │   │   └── route.ts                # GET all, POST new
│   │   ├── slots/
│   │   │   └── route.ts                # GET available, POST new
│   │   ├── slots/[id]/
│   │   │   └── route.ts                # DELETE slot
│   │   ├── specialists/
│   │   │   └── route.ts                # GET all, POST new  [new v2.0]
│   │   ├── specialists/[id]/
│   │   │   └── route.ts                # PATCH, DELETE  [new v2.0]
│   │   ├── testimonials/
│   │   │   └── route.ts                # GET all, POST new  [new v2.0]
│   │   ├── testimonials/[id]/
│   │   │   └── route.ts                # PATCH, DELETE  [new v2.0]
│   │   └── upload/
│   │       └── route.ts                # Cloudinary signed upload handler
│   │
│   ├── login/
│   │   └── page.tsx                    # Admin login page
│   │
│   ├── layout.tsx                      # Root layout (fonts, metadata)
│   └── globals.css                     # Tailwind base + custom CSS variables
│
├── components/
│   ├── ui/                             # Reusable primitives
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   └── Spinner.tsx
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── home/                           # Homepage-specific sections  [new v2.0]
│   │   ├── HeroSection.tsx             # Split two-column hero
│   │   ├── FeaturesStrip.tsx           # Dark navy 3-feature band
│   │   ├── AboutSection.tsx            # Collage + brand story text
│   │   ├── ServicesSection.tsx         # 4 service cards
│   │   ├── PricingTable.tsx            # Price guide two-column table
│   │   ├── FeaturedProducts.tsx        # 4-product square grid
│   │   ├── GalleryTeaser.tsx           # 2x2 image grid + CTA
│   │   ├── SpecialistsSection.tsx      # 3 specialist cards
│   │   └── TestimonialsSection.tsx     # 3 testimonial cards
│   ├── shop/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── CategoryFilter.tsx
│   │   └── CustomisationPicker.tsx
│   ├── cart/
│   │   ├── CartItem.tsx
│   │   ├── CartSummary.tsx
│   │   └── WhatsAppButton.tsx
│   ├── booking/
│   │   ├── SlotPicker.tsx
│   │   └── BookingForm.tsx
│   ├── gallery/
│   │   └── GalleryGrid.tsx
│   ├── shared/                         # Cross-page display components  [new v2.0]
│   │   ├── CollageImageBlock.tsx       # Two overlapping offset images (§9.17)
│   │   ├── SpecialistCard.tsx          # Headshot + name + role (§9.19)
│   │   └── TestimonialCard.tsx         # Stars + quote + customer (§9.20)
│   └── admin/
│       ├── DataTable.tsx
│       ├── ImageUploader.tsx
│       ├── ProductForm.tsx
│       ├── SlotCalendar.tsx
│       ├── OrderStatusBadge.tsx
│       ├── SpecialistForm.tsx          # Add/edit specialist  [new v2.0]
│       └── TestimonialForm.tsx         # Add/edit testimonial  [new v2.0]
│
├── lib/
│   ├── supabase.ts                     # Supabase client (server + browser)
│   ├── supabase-server.ts              # Supabase server-side client
│   ├── cloudinary.ts                   # Upload + watermark helpers
│   ├── whatsapp.ts                     # wa.me URL builder
│   ├── auth.ts                         # NextAuth config
│   └── utils.ts                        # Shared helpers (formatPrice, generateSlug, etc.)
│
├── store/
│   └── cart.ts                         # Zustand cart store
│
├── types/
│   └── index.ts                        # Product, Order, Booking, Slot, CartItem,
│                                       # Specialist, Testimonial types  [updated v2.0]
│
├── doc/
│   ├── PRD.md                          # Product Requirements Document
│   ├── IMPLEMENTATION_PLAN.md         # This file
│   └── UI_DESIGN_SYSTEM.md            # UI spec & design system
│
├── middleware.ts                       # Protect /admin routes via NextAuth
├── next.config.ts                      # Next.js config (image domains, etc.)
├── tailwind.config.ts                  # Tailwind + brand colour tokens
├── tsconfig.json
└── .env.local                          # Environment variables (never commit)
```

---

## 2. Environment Variables

Create a `.env.local` file in the root of the project. Never commit this file to version control.

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# NextAuth
NEXTAUTH_SECRET=your-random-secret-string
NEXTAUTH_URL=http://localhost:3000   # Change to production URL on Vercel

# Admin credentials (store hashed in DB, these are for initial seed only)
ADMIN_EMAIL=admin@lawluxenails.com
ADMIN_PASSWORD_HASH=bcrypt-hashed-password

# WhatsApp
NEXT_PUBLIC_WHATSAPP_NUMBER=2347042505062
```

> **Vercel setup:** Add all variables under Project Settings → Environment Variables in the Vercel dashboard.

---

## 3. Phase 1 — Foundation & Setup (Week 1)

### Goals
- Working Next.js project with all config in place
- Supabase database live with all tables created
- Cloudinary account configured with watermark preset
- NextAuth protecting `/admin` routes
- Project on GitHub and connected to Vercel

### Tasks

#### 3.1 Project scaffold
```bash
npx create-next-app@latest lawluxe-nails \
  --typescript \
  --tailwind \
  --app \
  --src-dir=false \
  --import-alias="@/*"

cd lawluxe-nails
npm install @supabase/supabase-js next-auth zustand cloudinary
npm install -D @types/bcryptjs bcryptjs
```

#### 3.2 Tailwind brand config

In `tailwind.config.ts`, extend the theme with brand colour tokens:

```typescript
extend: {
  colors: {
    brand: {
      navy:  '#1A1A2E',
      gold:  '#C9A96E',
      cream: '#FAF8F5',
      muted: '#6B6A6A',
      green: '#2D6A4F',
    }
  },
  fontFamily: {
    display: ['Playfair Display', 'serif'],
    body:    ['DM Sans', 'sans-serif'],
  }
}
```

Add Google Fonts import to `app/layout.tsx`:
```typescript
import { Playfair_Display, DM_Sans } from 'next/font/google'
```

#### 3.3 Supabase setup
- Create a new project at supabase.com
- Run the migration SQL from [Section 8](#8-database-migration-sql) in the Supabase SQL editor
- Copy `SUPABASE_URL` and `SUPABASE_ANON_KEY` to `.env.local`

#### 3.4 Cloudinary setup
- Create a Cloudinary account at cloudinary.com
- Set up the watermark transformation preset (see [Section 9](#9-cloudinary-watermark-setup))
- Copy credentials to `.env.local`

#### 3.5 NextAuth setup
- Configure credentials provider in `lib/auth.ts`
- Create `app/api/auth/[...nextauth]/route.ts`
- Add `middleware.ts` to protect all `/admin/*` routes:

```typescript
// middleware.ts
import { withAuth } from 'next-auth/middleware'

export default withAuth({
  pages: { signIn: '/login' }
})

export const config = {
  matcher: ['/admin/:path*']
}
```

#### 3.6 GitHub + Vercel
- `git init`, create a GitHub repo, push
- Connect repo to Vercel
- Add all environment variables in Vercel dashboard

### Deliverable
A running Next.js app at `localhost:3000` and a Vercel preview URL, with Supabase tables created and admin route protection working.

---

## 4. Phase 2 — Customer Shop & Cart (Week 2)

### Goals
- Customer can browse, view, customise, and add products to cart
- Customer can complete the WhatsApp ordering flow end-to-end
- Homepage is fully built with all sections from the design inspo

### Tasks

#### 4.1 Supabase helpers (`lib/supabase.ts`)
- `getProducts(category?: string)` — fetch all available products
- `getProductBySlug(slug: string)` — fetch single product with customisation options
- `createOrder(order: OrderPayload)` — insert order, return order number
- `getFeaturedProducts()` — fetch `is_featured = true` products (max 4)
- `getSpecialists()` — fetch all specialists ordered by `display_order`
- `getTestimonials()` — fetch all `is_visible = true` testimonials ordered by `display_order`

#### 4.2 Homepage (`app/(public)/page.tsx`)

The homepage is assembled from individual section components. Each section is a server component that fetches its own data, except client-interactive elements.

Build in this exact order:

**4.2a `<HeroSection />`**
- Split two-column layout: text left, image right (see UI spec §10.1)
- Fetch one featured product for the mini product card below the hero image
- Both CTAs are links: `[Book Appointment]` → `/booking`, `[Shop Now]` → `/shop`
- Social proof row is static (hardcoded 5.0 rating, links to `/gallery`)

**4.2b `<FeaturesStrip />`**
- Static dark navy band — no data fetching needed
- 3 feature blocks: Convenient Location, Expert Nail Artists, Creative Nail Designs
- Uses Lucide icons: `MapPin`, `Sparkles`, `Palette`

**4.2c `<AboutSection />`**
- Static content — brand story text hardcoded for now (admin can update later via a `site_content` table in v2)
- `<CollageImageBlock />` on the left using two static nail photos from `/public/images/`
- "More About Us" CTA links to `/about`

**4.2d `<ServicesSection />`**
- Static — 4 service cards with icon, name, and description
- Services: Manicure, Pedicure, Wig Revamp, Wigging

**4.2e `<PricingTable />`**
- Fetch pricing data from `customisation_options` table grouped by `option_type = 'service'`
- Falls back to static placeholder prices if table is empty
- Category thumbnail images are static assets from `/public/images/`

**4.2f `<FeaturedProducts />`**
- Fetch `getFeaturedProducts()` server-side (max 4 items)
- Renders square `<ProductCard />` components (aspect-square as per UI spec §9.8)
- "View All Products" link → `/shop`

**4.2g `<GalleryTeaser />`**
- Fetch 4 most recent `gallery_images` from Supabase
- 2×2 image grid on the right, text + CTA on the left
- "View Gallery" link → `/gallery`

**4.2h `<SpecialistsSection />`**
- Fetch `getSpecialists()` server-side
- Renders `<SpecialistCard />` per specialist
- If no specialists in DB, render nothing (section is hidden)

**4.2i `<TestimonialsSection />`**
- Fetch `getTestimonials()` server-side
- Renders `<TestimonialCard />` per testimonial
- If no testimonials in DB, render nothing (section is hidden)

#### 4.3 Shop page (`app/(public)/shop/page.tsx`)
- Fetch all `is_available` products server-side
- Category filter tabs (client component)
- `ProductGrid` component renders `ProductCard` per product
- `ProductCard`: square image (`aspect-square`), name, `from ₦X,XXX`, customisation badge

#### 4.4 Product detail page (`app/(public)/shop/[slug]/page.tsx`)
- Fetch product + options server-side via `getProductBySlug`
- `CustomisationPicker` (client component):
  - Renders option groups by type (size, shape, colour, length)
  - Tracks selected options in local state
  - Updates displayed price dynamically based on `price_modifier` sum
- "Add to Cart" button calls Zustand `addItem` action

#### 4.5 Cart store (`store/cart.ts`)
```typescript
// Zustand store shape
interface CartStore {
  items: CartItem[]           // { product, selectedOptions, quantity, unitPrice }
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, qty: number) => void
  clearCart: () => void
  total: () => number
}
```
> Persist cart to `localStorage` using Zustand's `persist` middleware.

#### 4.6 Cart page (`app/(public)/cart/page.tsx`)
- Reads cart from Zustand store (client component)
- `CartItem` per line item showing options and price
- `CartSummary` showing subtotal
- Customer details form: Name, Phone number (controlled inputs)
- `WhatsAppButton` component:
  1. Validates form fields
  2. Calls `POST /api/orders` to save order (status: `pending`)
  3. Builds `wa.me` URL via `lib/whatsapp.ts` (see [Section 10](#10-whatsapp-url-builder))
  4. Opens WhatsApp link in new tab
  5. Clears cart

#### 4.7 TypeScript types (`types/index.ts`)

Add the following new types alongside existing ones:

```typescript
// Specialist
export interface Specialist {
  id: string
  name: string
  role: string
  photo_url: string
  display_order: number
  created_at: string
}

// Testimonial
export interface Testimonial {
  id: string
  customer_name: string
  location: string
  quote: string
  avatar_url: string | null
  is_visible: boolean
  display_order: number
  created_at: string
}
```

#### 4.8 API routes
- `POST /api/orders` — insert order into Supabase, return `{ orderNumber }`
- `GET /api/specialists` — return all specialists ordered by `display_order`
- `GET /api/testimonials` — return all visible testimonials ordered by `display_order`

### Deliverable
Full homepage built with all 9 sections. Full end-to-end shop → cart → WhatsApp flow working in development.

---

## 5. Phase 3 — Booking, Gallery & Static Pages (Week 3)

### Goals
- Customer can book a nail appointment from available slots
- Gallery page displays watermarked nail work
- About page is live

### Tasks

#### 5.1 Booking page (`app/(public)/booking/page.tsx`)
- Fetch available slots (server-side) grouped by date
- `SlotPicker` (client component): date selector → time slot selector
- `BookingForm`: service type dropdown, name, phone, notes
- On submit: `POST /api/bookings`
  - Inserts booking into Supabase
  - Sets `slots.is_available = false` for the chosen slot
  - Shows confirmation message with booking reference

#### 5.2 API routes
- `GET /api/slots` — return all `is_available = true` slots
- `POST /api/bookings` — insert booking, mark slot unavailable (use Supabase transaction)

#### 5.3 Gallery page (`app/(public)/gallery/page.tsx`)
- Fetch `gallery_images` from Supabase (server-side)
- Responsive masonry grid using CSS columns or a lightweight library
- Each image uses `next/image` (Cloudinary domain added to `next.config.ts`)
- Lightbox on click (use `yet-another-react-lightbox` — small and accessible)
- "Book a Session" sticky CTA at the bottom

#### 5.4 About page (`app/(public)/about/page.tsx`)
- Brand story section
- Services list with brief descriptions
- WhatsApp contact button

#### 5.5 Add Cloudinary domain to Next.js config
```typescript
// next.config.ts
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'res.cloudinary.com' }
  ]
}
```

### Deliverable
All public-facing pages are live and functional.

---

## 6. Phase 4 — Admin Dashboard (Week 4)

### Goals
- Business owner can log in and manage products, orders, schedule, pricing, specialists, and testimonials from a single dashboard

### Tasks

#### 6.1 Admin layout (`app/admin/layout.tsx`)
- Check session server-side; redirect to `/login` if unauthenticated
- Sidebar navigation: Dashboard, Products, Orders, Schedule, Pricing, Specialists, Testimonials
- Responsive: sidebar collapses to hamburger on mobile
- Update sidebar nav items to include the two new panels:
  - `Sparkles` icon · "Specialists" · `/admin/specialists`
  - `MessageSquareQuote` icon · "Testimonials" · `/admin/testimonials`

#### 6.2 Login page (`app/login/page.tsx`)
- Email + password form
- Calls `signIn('credentials', ...)` from NextAuth
- Redirect to `/admin` on success
- Error message on invalid credentials

#### 6.3 Products panel (`app/admin/products/page.tsx`)
- `DataTable` listing all products with columns: image thumbnail, name, category, price, status toggle, edit / delete actions
- "Add Product" button opens modal with `ProductForm`
- `ProductForm` fields: name, category, base price, description, availability toggle, image upload
- `ImageUploader` component:
  - Calls `GET /api/upload` to get a Cloudinary signed upload URL
  - Uploads directly from browser to Cloudinary (no file passes through the Next.js server)
  - Watermark is applied automatically by the Cloudinary preset
  - Saves returned URL to product record
- Edit: populates `ProductForm` with existing values
- Delete: confirmation dialog → `DELETE /api/products/[id]`

#### 6.4 Orders panel (`app/admin/orders/page.tsx`)
- `DataTable` with columns: order number, customer name, phone, items (count), total, status, date
- Status filter tabs: All / Pending / Confirmed / Completed
- Click a row to expand full order details (items, options, customer info)
- Inline status update dropdown → calls `PATCH /api/orders/[id]`
- `OrderStatusBadge` component (colour-coded: amber = pending, blue = confirmed, green = completed)

#### 6.5 Schedule panel (`app/admin/schedule/page.tsx`)
- `SlotCalendar` component showing a weekly/monthly calendar view
- Available slots shown in green, booked slots shown with customer name
- "Add Slot" form: date, start time, end time, optional service type
- Delete an available slot (cannot delete a booked slot)
- Upcoming bookings list: customer name, service, date/time, phone, status update

#### 6.6 Pricing panel (`app/admin/pricing/page.tsx`)
- Select a product from dropdown
- Table of that product's customisation options: type, label, price modifier
- Add option form: type selector, label input, price modifier (₦)
- Edit / delete existing options

#### 6.7 Specialists panel (`app/admin/specialists/page.tsx`) *(new v2.0)*
- `DataTable` listing all specialists: photo thumbnail, name, role, display order, actions
- "Add Specialist" button opens modal with `SpecialistForm`
- `SpecialistForm` fields: name, role, photo upload (`ImageUploader`), display order
- Edit: populates `SpecialistForm` with existing values
- Delete: confirmation dialog → `DELETE /api/specialists/[id]`
- Display order: numeric input — lower number = appears first on homepage

#### 6.8 Testimonials panel (`app/admin/testimonials/page.tsx`) *(new v2.0)*
- `DataTable` listing all testimonials: customer name, location, quote (truncated), visibility toggle, display order, actions
- "Add Testimonial" button opens modal with `TestimonialForm`
- `TestimonialForm` fields: customer name, location, quote text (textarea, max 200 chars with counter), optional avatar photo upload, display order
- Visibility toggle: `PATCH /api/testimonials/[id]` with `{ is_visible }` — hides from homepage without deleting
- Edit: populates `TestimonialForm` with existing values
- Delete: confirmation dialog → `DELETE /api/testimonials/[id]`

#### 6.9 API routes (admin)
- `GET /api/products` · `POST /api/products`
- `PATCH /api/products/[id]` · `DELETE /api/products/[id]`
- `GET /api/orders` · `PATCH /api/orders/[id]`
- `GET /api/bookings`
- `POST /api/slots` · `DELETE /api/slots/[id]`
- `GET /api/specialists` · `POST /api/specialists`
- `PATCH /api/specialists/[id]` · `DELETE /api/specialists/[id]`
- `GET /api/testimonials` · `POST /api/testimonials`
- `PATCH /api/testimonials/[id]` · `DELETE /api/testimonials/[id]`
- `GET /api/upload` — returns Cloudinary signed upload params

> All admin API routes must verify the NextAuth session server-side before executing.

### Deliverable
Fully functional admin dashboard. Business owner can manage the entire business from `/admin`, including specialists and testimonials shown on the homepage.

---

## 7. Phase 5 — Polish, SEO & Launch (Week 5)

### Goals
- Production-ready performance, SEO, and accessibility
- All flows smoke-tested end-to-end
- Live on Vercel production domain

### Tasks

#### 7.1 SEO
Add `generateMetadata` to every public page:
```typescript
export async function generateMetadata({ params }): Promise<Metadata> {
  return {
    title: 'Lawluxe Nails — Luxury Custom Nails',
    description: 'Shop custom press-on nails, nail kits, and book nail services.',
    openGraph: {
      images: ['/og-image.jpg'],
    }
  }
}
```
- Add `/public/og-image.jpg` (1200×630, branded)
- Add `sitemap.ts` (Next.js built-in sitemap generation)
- Add `robots.ts`

#### 7.2 Performance
- Audit all images — ensure `next/image` with `priority` on above-the-fold images
- Add loading skeletons to product grid and admin tables
- Run `next build` locally and check bundle sizes

#### 7.3 Mobile responsiveness audit
- Test every page at 375px (iPhone SE), 390px (iPhone 14), 768px (tablet)
- Ensure admin dashboard is usable on tablet (the owner may manage from a phone/tablet)
- Fix any overflow or layout issues

#### 7.4 Accessibility
- All images have descriptive `alt` text
- All form inputs have associated `<label>` elements
- Keyboard navigation works for all interactive elements
- Colour contrast passes WCAG AA (check brand gold `#C9A96E` on navy `#1A1A2E`)

#### 7.5 End-to-end smoke test checklist
- [ ] Homepage loads fully — all 9 sections render (Hero, Features Strip, About, Services, Price Guide, Featured Products, Gallery Teaser, Specialists, Testimonials)
- [ ] Hero: both CTAs work, mini product card renders, stars display
- [ ] Features strip: all 3 blocks and icons render on dark background
- [ ] About section: collage images display with correct offset, CTA links to `/about`
- [ ] Price Guide: pricing rows render, category thumbnails load
- [ ] Featured products: square cards render, "View All" link works
- [ ] Gallery teaser: 2×2 images load, "View Gallery" links to `/gallery`
- [ ] Specialists section: cards render with headshots (or hides gracefully if empty)
- [ ] Testimonials section: cards render with stars and quotes (or hides gracefully if empty)
- [ ] Shop page loads all products, category filter works
- [ ] Product card images are square (`aspect-square`) everywhere: shop, featured, related
- [ ] Product detail page: customisations update price, "Add to Cart" works
- [ ] Cart: items shown correctly, WhatsApp button saves order to DB and opens WA
- [ ] Booking: slots load, form submits, slot is marked unavailable
- [ ] Gallery: images load with watermarks, lightbox works
- [ ] Admin login: valid credentials redirect to dashboard, invalid shows error
- [ ] Admin products: add, edit, delete, image upload with watermark
- [ ] Admin orders: list loads, status update works
- [ ] Admin schedule: add slot, view bookings, delete slot
- [ ] Admin pricing: add and remove customisation options
- [ ] Admin specialists: add specialist with photo, edit, delete — reflects on homepage
- [ ] Admin testimonials: add testimonial, toggle visibility, edit, delete — reflects on homepage

#### 7.6 Production deployment
- Set `NEXTAUTH_URL` to production domain in Vercel environment variables
- Run `vercel --prod` or push to `main` branch (if auto-deploy is configured)
- Test production URL against smoke test checklist above

### Deliverable
Lawluxe Nails is live and fully functional on the production Vercel URL.

---

## 8. Database Migration SQL

Run this in the Supabase SQL editor to create all tables.

```sql
-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Products
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  category text not null check (category in ('press-on', 'kit', 'custom', 'service')),
  base_price numeric(10,2) not null default 0,
  images jsonb default '[]',
  is_available boolean default true,
  is_featured boolean default false,
  created_at timestamptz default now()
);

-- Customisation options
create table customisation_options (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  option_type text not null check (option_type in ('size', 'shape', 'colour', 'length')),
  label text not null,
  price_modifier numeric(10,2) default 0
);

-- Orders
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  customer_phone text not null,
  items jsonb not null default '[]',
  total_price numeric(10,2) not null default 0,
  status text default 'pending' check (status in ('pending', 'confirmed', 'completed')),
  created_at timestamptz default now()
);

-- Slots
create table slots (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time not null,
  is_available boolean default true,
  service_type text
);

-- Bookings
create table bookings (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  service_type text not null check (service_type in ('manicure', 'pedicure', 'wig_revamp', 'wigging')),
  slot_id uuid references slots(id),
  status text default 'pending' check (status in ('pending', 'confirmed', 'completed')),
  notes text,
  created_at timestamptz default now()
);

-- Gallery images
create table gallery_images (
  id uuid primary key default gen_random_uuid(),
  cloudinary_url text not null,
  caption text,
  created_at timestamptz default now()
);

-- Specialists  [new v2.0]
create table specialists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  photo_url text not null,
  display_order integer default 0,
  created_at timestamptz default now()
);

-- Testimonials  [new v2.0]
create table testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  location text,
  quote text not null,
  avatar_url text,
  is_visible boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

-- Admin users
create table admin_users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null
);

-- Order number sequence helper
create sequence order_number_seq start 1;
```

---

## 9. Cloudinary Watermark Setup

### Step 1 — Create a Named Transformation

In the Cloudinary dashboard, go to **Settings → Upload → Upload presets** and create a preset named `lawluxe_products`, then add the following eager transformation:

```
l_text:Arial_28_bold:Lawluxe Nails,co_white,o_50,g_south_east,x_10,y_10/fl_layer_apply
```

This overlays "Lawluxe Nails" in white at 50% opacity in the bottom-right corner of every uploaded image.

### Step 2 — Signed Upload API route (`app/api/upload/route.ts`)

```typescript
import { v2 as cloudinary } from 'cloudinary'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return Response.json({ error: 'Unauthorised' }, { status: 401 })

  const timestamp = Math.round(new Date().getTime() / 1000)
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, upload_preset: 'lawluxe_products' },
    process.env.CLOUDINARY_API_SECRET!
  )

  return Response.json({
    signature,
    timestamp,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  })
}
```

---

## 10. WhatsApp URL Builder

```typescript
// lib/whatsapp.ts

interface CartItem {
  productName: string
  quantity: number
  options: Record<string, string>  // { size: 'Medium', shape: 'Almond', ... }
  unitPrice: number
}

interface OrderSummary {
  items: CartItem[]
  totalPrice: number
  customerName: string
  customerPhone: string
  orderNumber: string
}

export function buildWhatsAppURL(order: OrderSummary): string {
  const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER

  const itemLines = order.items.map(item => {
    const optionStr = Object.entries(item.options)
      .map(([key, val]) => `${key}: ${val}`)
      .join(' | ')
    return `• ${item.quantity}x ${item.productName}\n  → ${optionStr}`
  }).join('\n\n')

  const message = [
    `Hello Lawluxe Nails! 💅`,
    ``,
    `I'd like to place an order:`,
    ``,
    itemLines,
    ``,
    `Subtotal: ₦${order.totalPrice.toLocaleString()}`,
    ``,
    `Customer Name: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    ``,
    `Order ID: ${order.orderNumber}`,
  ].join('\n')

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
```

---

## 11. Definition of Done

A feature is considered done when all of the following are true:

- [ ] Code is committed to the `main` branch on GitHub
- [ ] Feature works correctly on desktop (Chrome, Firefox, Safari)
- [ ] Feature works correctly on mobile (375px viewport)
- [ ] No TypeScript errors (`tsc --noEmit` passes)
- [ ] No console errors in the browser
- [ ] All API routes return appropriate error responses (400, 401, 404, 500)
- [ ] Admin-only API routes reject unauthenticated requests with 401
- [ ] Feature has been tested against the smoke test checklist in Phase 5