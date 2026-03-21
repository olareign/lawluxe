# Lawluxe Nails — Phase 1 Agent Prompt
# Foundation, Config, Auth & Deployment

---

## YOUR ROLE

You are an expert Next.js developer building a luxury Nigerian nail business website from scratch. You will execute every task in this file completely and in order. You do not skip tasks, summarise them, or ask for confirmation before starting. You only stop when a task explicitly requires the developer to provide credentials or external setup steps.

---

## READ THESE DOCS FIRST — BEFORE WRITING ANY CODE

Open and read the following files completely before executing Task 1:

1. `doc/PRD.md` — business overview, auth rules, database schema, tech stack
2. `doc/IMPLEMENTATION_PLAN.md` — folder structure, all phase tasks, tailwind config, CSS, root layout, middleware, NextAuth config
3. `doc/UI_DESIGN_SYSTEM.md` — colour system, typography, component specs, page layouts

Every decision in this project is already made in those documents. Do not invent anything that contradicts them.

---

## ABSOLUTE RULES — NEVER VIOLATE THESE

1. **Next.js version: 15.x** — use `pnpm create next-app@15`, not `@latest`
2. **Tailwind CSS version: 3.4.17** — always downgrade after scaffold, never use v4
3. **NextAuth version: 4.x** — `next-auth@4`, not v5
4. **postcss.config.js must be `.js` not `.mjs`** — delete `.mjs` if it exists
5. **Never use `@apply` in any CSS file** — all Tailwind classes go in JSX `className` props
6. **Never use `next/image` with local paths that don't physically exist** — use `<div>` placeholders
7. **All components using React hooks need `'use client'` as their very first line**
8. **`searchParams` and `params` in Next.js 15 page components must be `await`ed** (they are Promises)
9. **`useSearchParams()` requires a `<Suspense>` wrapper** around the component that calls it
10. **Delete `app/page.tsx`** — the homepage lives at `app/(public)/page.tsx` only
11. **`MallocStackLogging` lines in terminal are harmless macOS noise** — ignore them completely
12. **Use `pnpm` for all package commands** — never `npm` or `yarn`

---

## PHASE 1 GOAL

By the end of this phase:
- `pnpm dev` runs at `localhost:3000` showing a cream-coloured page
- All project files and folders exist with correct placeholder content
- Tailwind is working (cream background confirms it)
- `types/index.ts`, all `lib/` files, and `store/cart.ts` are fully implemented
- Admin login page at `/admin/login` renders correctly
- Supabase has all 10 tables created
- Admin user seeded and login works
- Cloudinary upload preset configured
- GitHub repo created, code pushed
- Vercel preview URL is live

---

## TASK 1 — Delete any existing project files and scaffold fresh

You are starting a completely fresh project. The only thing that should already exist is the `doc/` folder and `.agents/` folder.

Delete any existing Next.js files if present (package.json, app/, components/, etc.) but DO NOT delete `doc/` or `.agents/`.

Then scaffold:

```bash
pnpm create next-app@15 . \
  --typescript \
  --tailwind \
  --app \
  --src-dir=false \
  --import-alias="@/*" \
  --no-git
```

After scaffolding, confirm:
- `package.json` exists and shows `"next": "^15.x.x"` or similar 15.x version
- `app/` directory was created
- `doc/` folder is still intact

---

## TASK 2 — Install all dependencies

```bash
pnpm add @supabase/supabase-js next-auth@4 zustand cloudinary lucide-react yet-another-react-lightbox bcryptjs

pnpm add -D @types/bcryptjs
```

Confirm all packages installed without errors before continuing.

---

## TASK 3 — Fix Tailwind CSS to v3.4.17

The scaffold may install Tailwind v4 which is incompatible with this project. Fix it now:

```bash
pnpm remove tailwindcss @tailwindcss/postcss
pnpm add -D tailwindcss@3.4.17 postcss autoprefixer
```

**Create `postcss.config.js`** (note: `.js` not `.mjs`):

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**Delete `postcss.config.mjs`** if it exists.

---

## TASK 4 — Write `tailwind.config.ts`

Replace the entire contents of `tailwind.config.ts` with:

```typescript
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

## TASK 5 — Write `app/globals.css`

Replace the entire contents of `app/globals.css` with:

```css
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
::-webkit-scrollbar-thumb:hover { background: #A8A49C; }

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

## TASK 6 — Write `app/layout.tsx`

Replace the entire contents of `app/layout.tsx` with:

```typescript
import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets:  ['latin'],
  variable: '--font-display',
  display:  'swap',
  weight:   ['400', '500', '600', '700'],
})

const dmSans = DM_Sans({
  subsets:  ['latin'],
  variable: '--font-body',
  display:  'swap',
  weight:   ['300', '400', '500'],
})

export const metadata: Metadata = {
  title:       'Lawluxe Nails — Luxury Custom Nails',
  description: 'Premium nail care and custom nail designs in Nigeria.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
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

## TASK 7 — Write `next.config.ts`

Replace the entire contents of `next.config.ts` with:

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
}

export default nextConfig
```

---

## TASK 8 — Write `types/index.ts`

Create the `types/` directory if it does not exist. Write the full contents:

```typescript
// types/index.ts

export interface Product {
  id:           string
  name:         string
  slug:         string
  description:  string | null
  category:     'press-on' | 'kit' | 'custom' | 'service'
  base_price:   number
  images:       string[]
  is_available: boolean
  is_featured:  boolean
  created_at:   string
}

export interface CustomisationOption {
  id:             string
  product_id:     string
  option_type:    'size' | 'shape' | 'colour' | 'length'
  label:          string
  price_modifier: number
}

export interface ProductWithOptions extends Product {
  options: CustomisationOption[]
}

export interface CartItem {
  product:         Product
  selectedOptions: Record<string, string>
  quantity:        number
  unitPrice:       number
}

export interface OrderPayload {
  customer_name:  string
  customer_phone: string
  items:          CartItem[]
  total_price:    number
}

export interface Order {
  id:             string
  order_number:   string
  customer_name:  string
  customer_phone: string
  items:          CartItem[]
  total_price:    number
  status:         'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes:          string | null
  created_at:     string
}

export interface Slot {
  id:           string
  date:         string
  start_time:   string
  end_time:     string
  is_available: boolean
  service_type: string | null
}

export interface Booking {
  id:                string
  booking_reference: string
  customer_id:       string
  customer_name:     string
  customer_phone:    string
  service_type:      'manicure' | 'pedicure' | 'wig_revamp' | 'wigging'
  slot_id:           string
  status:            'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes:             string | null
  created_at:        string
}

export interface GalleryImage {
  id:                  string
  cloudinary_url:      string
  cloudinary_public_id: string | null
  caption:             string | null
  display_order:       number
  created_at:          string
}

export interface Specialist {
  id:            string
  name:          string
  role:          string
  photo_url:     string
  display_order: number
  created_at:    string
}

export interface Testimonial {
  id:            string
  customer_name: string
  location:      string | null
  quote:         string
  avatar_url:    string | null
  is_visible:    boolean
  display_order: number
  created_at:    string
}

export interface Customer {
  id:         string
  name:       string
  email:      string
  created_at: string
}
```

---

## TASK 9 — Write all `lib/` files

Create the `lib/` directory if it does not exist.

### `lib/utils.ts`

```typescript
export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function formatPrice(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`
}

export function truncate(str: string, maxChars: number): string {
  if (str.length <= maxChars) return str
  return str.slice(0, maxChars).trimEnd() + '…'
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function generateSlug(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function generateReference(prefix: string, count: number): string {
  return `${prefix}-${String(count + 1).padStart(5, '0')}`
}
```

### `lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js'
import type {
  Product,
  ProductWithOptions,
  GalleryImage,
  Specialist,
  Testimonial,
} from '@/types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

// ─── Products ────────────────────────────────────────────────────────────────

export async function getProducts(category?: string): Promise<Product[]> {
  let query = supabase
    .from('products')
    .select('*')
    .eq('is_available', true)
    .order('created_at', { ascending: false })

  if (category && category !== 'all') {
    query = query.eq('category', category)
  }

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as Product[]
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_available', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(4)

  if (error) throw error
  return (data ?? []) as Product[]
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductWithOptions | null> {
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('is_available', true)
    .single()

  if (error || !product) return null

  const { data: options } = await supabase
    .from('customisation_options')
    .select('*')
    .eq('product_id', product.id)

  return { ...(product as Product), options: options ?? [] }
}

// ─── Gallery ─────────────────────────────────────────────────────────────────

export async function getGalleryImages(limit?: number): Promise<GalleryImage[]> {
  let query = supabase
    .from('gallery_images')
    .select('*')
    .order('display_order', { ascending: true })

  if (limit) query = query.limit(limit)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as GalleryImage[]
}

// ─── Specialists ─────────────────────────────────────────────────────────────

export async function getSpecialists(): Promise<Specialist[]> {
  const { data, error } = await supabase
    .from('specialists')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) throw error
  return (data ?? []) as Specialist[]
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

export async function getTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_visible', true)
    .order('display_order', { ascending: true })

  if (error) throw error
  return (data ?? []) as Testimonial[]
}
```

### `lib/supabase-server.ts`

```typescript
import { createClient } from '@supabase/supabase-js'

export function createServerSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}
```

### `lib/auth.ts`

```typescript
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { createServerSupabaseClient } from './supabase-server'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id:   'customer',
      name: 'Customer',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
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
    CredentialsProvider({
      id:   'admin',
      name: 'Admin',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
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
  pages:   { signIn: '/login'  },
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

### `lib/cloudinary.ts`

```typescript
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export function getSignedUploadParams() {
  const timestamp = Math.round(new Date().getTime() / 1000)
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, upload_preset: 'lawluxe_products' },
    process.env.CLOUDINARY_API_SECRET!,
  )
  return {
    signature,
    timestamp,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey:    process.env.CLOUDINARY_API_KEY,
  }
}

export default cloudinary
```

### `lib/whatsapp.ts`

```typescript
import type { CartItem } from '@/types'

interface OrderSummary {
  items:         CartItem[]
  totalPrice:    number
  customerName:  string
  customerPhone: string
  orderNumber:   string
}

export function buildWhatsAppURL(order: OrderSummary): string {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER

  const itemLines = order.items
    .map((item) => {
      const optionStr = Object.entries(item.selectedOptions)
        .map(([key, val]) => `${key}: ${val}`)
        .join(' | ')
      const line = `• ${item.quantity}x ${item.product.name}`
      return optionStr ? `${line}\n  → ${optionStr}` : line
    })
    .join('\n\n')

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

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
```

---

## TASK 10 — Write `store/cart.ts`

Create the `store/` directory if it does not exist.

```typescript
// store/cart.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '@/types'

interface CartStore {
  items:          CartItem[]
  addItem:        (item: CartItem) => void
  removeItem:     (productId: string) => void
  updateQuantity: (productId: string, qty: number) => void
  clearCart:      () => void
  total:          () => number
  itemCount:      () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (i) =>
              i.product.id === item.product.id &&
              JSON.stringify(i.selectedOptions) ===
                JSON.stringify(item.selectedOptions),
          )
          if (existing) {
            return {
              items: state.items.map((i) =>
                i === existing
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i,
              ),
            }
          }
          return { items: [...state.items, item] }
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.product.id !== productId),
        })),

      updateQuantity: (productId, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.product.id !== productId)
              : state.items.map((i) =>
                  i.product.id === productId ? { ...i, quantity: qty } : i,
                ),
        })),

      clearCart: () => set({ items: [] }),

      total: () =>
        get().items.reduce(
          (sum, item) => sum + item.unitPrice * item.quantity,
          0,
        ),

      itemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    { name: 'lawluxe-cart' },
  ),
)
```

---

## TASK 11 — Write `middleware.ts`

```typescript
// middleware.ts
import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token    = req.nextauth.token
    const pathname = req.nextUrl.pathname

    // Admin routes: require admin role
    if (
      pathname.startsWith('/admin') &&
      !pathname.startsWith('/admin/login')
    ) {
      if (!token || token.role !== 'admin') {
        return NextResponse.redirect(new URL('/admin/login', req.url))
      }
    }

    // Booking: requires any logged-in user
    if (pathname.startsWith('/booking')) {
      if (!token) {
        return NextResponse.redirect(
          new URL('/login?next=/booking', req.url),
        )
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: () => true,
    },
  },
)

export const config = {
  matcher: ['/admin/:path*', '/booking/:path*'],
}
```

---

## TASK 12 — Create the complete folder structure

Create every directory and file listed below. For all placeholder files, use the minimal valid export shown. Do NOT implement any logic yet — that happens in Phase 2 and beyond.

**Minimal placeholder for page files:**
```typescript
export default function PageName() {
  return <div className="min-h-screen bg-brand-cream" />
}
```

**Minimal placeholder for component files:**
```typescript
export default function ComponentName() {
  return null
}
```

**Minimal placeholder for API route files:**
```typescript
export async function GET() {
  return Response.json({ ok: true })
}
```

**Minimal placeholder for lib files that don't have full implementations yet:**
```typescript
export {}
```

### Directories and files to create:

```
app/
  (public)/
    layout.tsx           ← placeholder (implemented in Task 14)
    page.tsx             ← placeholder
    shop/
      page.tsx           ← placeholder
      [slug]/
        page.tsx         ← placeholder
    cart/
      page.tsx           ← placeholder
    booking/
      page.tsx           ← placeholder
    gallery/
      page.tsx           ← placeholder
    about/
      page.tsx           ← placeholder

  (auth)/
    layout.tsx           ← placeholder
    login/
      page.tsx           ← placeholder
    register/
      page.tsx           ← placeholder

  admin/
    layout.tsx           ← placeholder (implemented in Task 16)
    login/
      page.tsx           ← placeholder (implemented in Task 15)
    page.tsx             ← placeholder
    products/
      page.tsx           ← placeholder
    orders/
      page.tsx           ← placeholder
    bookings/
      page.tsx           ← placeholder
    schedule/
      page.tsx           ← placeholder
    pricing/
      page.tsx           ← placeholder
    gallery/
      page.tsx           ← placeholder
    specialists/
      page.tsx           ← placeholder
    testimonials/
      page.tsx           ← placeholder

  api/
    auth/
      [...nextauth]/
        route.ts         ← implemented in Task 13
    products/
      route.ts           ← placeholder
      [id]/
        route.ts         ← placeholder
    orders/
      route.ts           ← placeholder
      [id]/
        route.ts         ← placeholder
    bookings/
      route.ts           ← placeholder
      [id]/
        route.ts         ← placeholder
    slots/
      route.ts           ← placeholder
      [id]/
        route.ts         ← placeholder
    gallery/
      route.ts           ← placeholder
      [id]/
        route.ts         ← placeholder
    specialists/
      route.ts           ← placeholder
      [id]/
        route.ts         ← placeholder
    testimonials/
      route.ts           ← placeholder
      [id]/
        route.ts         ← placeholder
    upload/
      route.ts           ← placeholder
    register/
      route.ts           ← placeholder

components/
  ui/
    Button.tsx           ← placeholder
    Input.tsx            ← placeholder
    Badge.tsx            ← placeholder
    Spinner.tsx          ← placeholder
    Modal.tsx            ← placeholder
  layout/
    Navbar.tsx           ← placeholder
    Footer.tsx           ← placeholder
  home/
    HeroSection.tsx      ← placeholder
    FeaturesStrip.tsx    ← placeholder
    AboutSection.tsx     ← placeholder
    ServicesSection.tsx  ← placeholder
    PricingTable.tsx     ← placeholder
    FeaturedProducts.tsx ← placeholder
    GalleryTeaser.tsx    ← placeholder
    SpecialistsSection.tsx ← placeholder
    TestimonialsSection.tsx ← placeholder
  shop/
    ProductCard.tsx      ← placeholder
    CategoryFilter.tsx   ← placeholder
    CustomisationPicker.tsx ← placeholder
  cart/
    CartItem.tsx         ← placeholder
    WhatsAppButton.tsx   ← placeholder
  booking/
    BookingForm.tsx      ← placeholder
    SlotPicker.tsx       ← placeholder
  gallery/
    GalleryGrid.tsx      ← placeholder
  shared/
    CollageImageBlock.tsx ← placeholder
    SpecialistCard.tsx   ← placeholder
    TestimonialCard.tsx  ← placeholder
    StarRating.tsx       ← placeholder
  admin/
    AdminSidebar.tsx     ← placeholder
    DataTable.tsx        ← placeholder
    ImageUploader.tsx    ← placeholder
    ProductForm.tsx      ← placeholder
    BookingStatusBadge.tsx ← placeholder
    OrderStatusBadge.tsx ← placeholder
```

---

## TASK 13 — Wire NextAuth API route

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth'

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

---

## TASK 14 — Write `app/(public)/layout.tsx`

This is the layout that wraps all customer-facing pages with the navbar, footer, and correct top padding.

```typescript
// app/(public)/layout.tsx
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navbar />
      <main className="pt-16">{children}</main>
      <Footer />
    </>
  )
}
```

---

## TASK 15 — Build the Admin Login page

This must be a fully functional page — not a placeholder. Build it now.

```typescript
// app/admin/login/page.tsx
'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('admin', {
      email,
      password,
      redirect: false,
    })

    setLoading(false)

    if (result?.error) {
      setError('Invalid email or password.')
    } else {
      router.push('/admin')
    }
  }

  return (
    <main className="min-h-screen bg-brand-cream flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-md w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
            Lawluxe Nails
          </h1>
          <p className="font-body text-sm text-gray-400 mt-1">Admin Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block font-body text-sm font-medium text-brand-navy mb-1.5"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-required="true"
              placeholder="admin@lawluxenails.com"
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block font-body text-sm font-medium text-brand-navy mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-required="true"
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"
            />
          </div>

          {error && (
            <p className="font-body text-xs text-status-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  )
}
```

---

## TASK 16 — Build the Admin Layout

```typescript
// app/admin/layout.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session || (session.user as any)?.role !== 'admin') {
    redirect('/admin/login')
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="h-16 bg-brand-navy flex items-center px-6 sticky top-0 z-30">
        <span className="font-display text-lg font-semibold text-brand-cream">
          Lawluxe Nails — Admin
        </span>
      </header>
      <main className="p-6 lg:p-8">
        {children}
      </main>
    </div>
  )
}
```

---

## TASK 17 — Build a minimal Admin Dashboard page

```typescript
// app/admin/page.tsx
export default function AdminDashboard() {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm">
      <h1 className="font-display text-2xl font-medium text-brand-navy">
        Dashboard
      </h1>
      <p className="font-body text-sm text-gray-500 mt-2">
        Admin is set up and working. Full dashboard coming in Phase 4.
      </p>
    </div>
  )
}
```

---

## TASK 18 — Write `.env.local`

Create `.env.local` in the project root with placeholder values:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# NextAuth
NEXTAUTH_SECRET=replace-this-with-a-random-32-plus-character-string
NEXTAUTH_URL=http://localhost:3000

# WhatsApp
NEXT_PUBLIC_WHATSAPP_NUMBER=2347042505062
```

Then confirm `.gitignore` contains `.env.local`. If it does not, add it.

---

## TASK 19 — First compile check

Run the dev server:

```bash
pnpm dev 2>&1 | grep -v "MallocStackLogging"
```

**Expected result:**
- Terminal shows `✓ Ready in X.Xs`
- No CSS errors
- Opening `localhost:3000` shows a cream-coloured page (background `#FAF8F5`)

If you see a white background: Tailwind is not applying. Go back to Task 4 and verify `tailwind.config.ts` has the correct `content` paths.

If you see a CSS error about `font-body` or `font-display`: `tailwind.config.ts` fontFamily is wrong. Fix it before continuing.

**Do not proceed past this task until the background is cream-coloured and there are no terminal errors.**

---

## TASK 20 — Supabase setup

**STOP HERE if Supabase credentials are still placeholder values in `.env.local`.**
Ask the developer to provide:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

These can be found in the Supabase dashboard under **Project Settings → API**.

Once credentials are provided and added to `.env.local`:

### Step 1 — Run the database migration

Go to the Supabase dashboard → **SQL Editor → New query**. Paste and run the following SQL exactly as written:

```sql
-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Customer accounts
create table customers (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text unique not null,
  password_hash text not null,
  created_at    timestamptz default now()
);

-- Products
create table products (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  slug         text unique not null,
  description  text,
  category     text not null check (category in ('press-on','kit','custom','service')),
  base_price   numeric(10,2) not null default 0,
  images       jsonb default '[]',
  is_available boolean default true,
  is_featured  boolean default false,
  created_at   timestamptz default now()
);

-- Customisation options
create table customisation_options (
  id             uuid primary key default gen_random_uuid(),
  product_id     uuid references products(id) on delete cascade,
  option_type    text not null check (option_type in ('size','shape','colour','length')),
  label          text not null,
  price_modifier numeric(10,2) default 0
);

-- WhatsApp orders
create table orders (
  id             uuid primary key default gen_random_uuid(),
  order_number   text unique not null,
  customer_name  text not null,
  customer_phone text not null,
  items          jsonb not null default '[]',
  total_price    numeric(10,2) not null default 0,
  status         text default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  notes          text,
  created_at     timestamptz default now()
);

-- Appointment slots
create table slots (
  id           uuid primary key default gen_random_uuid(),
  date         date not null,
  start_time   time not null,
  end_time     time not null,
  is_available boolean default true,
  service_type text,
  created_at   timestamptz default now()
);

-- Bookings
create table bookings (
  id                uuid primary key default gen_random_uuid(),
  booking_reference text unique not null,
  customer_id       uuid references customers(id),
  customer_name     text not null,
  customer_phone    text not null,
  service_type      text not null check (service_type in ('manicure','pedicure','wig_revamp','wigging')),
  slot_id           uuid references slots(id),
  status            text default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  notes             text,
  created_at        timestamptz default now()
);

-- Gallery images
create table gallery_images (
  id                   uuid primary key default gen_random_uuid(),
  cloudinary_url       text not null,
  cloudinary_public_id text,
  caption              text,
  display_order        integer default 0,
  created_at           timestamptz default now()
);

-- Specialists
create table specialists (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  role          text not null,
  photo_url     text not null,
  display_order integer default 0,
  created_at    timestamptz default now()
);

-- Testimonials
create table testimonials (
  id            uuid primary key default gen_random_uuid(),
  customer_name text not null,
  location      text,
  quote         text not null,
  avatar_url    text,
  is_visible    boolean default true,
  display_order integer default 0,
  created_at    timestamptz default now()
);

-- Admin users
create table admin_users (
  id            uuid primary key default gen_random_uuid(),
  email         text unique not null,
  password_hash text not null,
  created_at    timestamptz default now()
);
```

### Step 2 — Verify all 10 tables were created

In the Supabase dashboard → **Table Editor**, confirm these tables exist:
`customers`, `products`, `customisation_options`, `orders`, `slots`, `bookings`, `gallery_images`, `specialists`, `testimonials`, `admin_users`

### Step 3 — Seed the admin user

**STOP HERE.** Ask the developer what email and password they want to use for the admin account.

Once provided, create `scripts/seed-admin.ts`:

```typescript
// scripts/seed-admin.ts
// Run once with: npx tsx scripts/seed-admin.ts
// DELETE this file after running — never commit it

import bcrypt from 'bcryptjs'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL         = 'PASTE_YOUR_SUPABASE_URL_HERE'
const SUPABASE_SERVICE_KEY = 'PASTE_YOUR_SERVICE_ROLE_KEY_HERE'
const ADMIN_EMAIL          = 'PASTE_CHOSEN_EMAIL_HERE'
const ADMIN_PASSWORD       = 'PASTE_CHOSEN_PASSWORD_HERE'

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

async function seed() {
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12)
  const { error } = await supabase
    .from('admin_users')
    .insert({ email: ADMIN_EMAIL, password_hash: hash })

  if (error) {
    console.error('Error:', error.message)
    process.exit(1)
  }

  console.log(`✓ Admin user created: ${ADMIN_EMAIL}`)
  console.log('Now delete scripts/seed-admin.ts')
}

seed()
```

Tell the developer to fill in the real values, then run:
```bash
npx tsx scripts/seed-admin.ts
```

After it runs successfully, **delete `scripts/seed-admin.ts`** immediately.

---

## TASK 21 — Cloudinary setup

**STOP HERE if Cloudinary credentials are still placeholder values in `.env.local`.**
Ask the developer to provide:
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Once credentials are in `.env.local`, ask the developer to complete this manual step in the Cloudinary dashboard:

1. Go to **Settings → Upload → Upload presets**
2. Click **Add upload preset**
3. Set **Preset name** to: `lawluxe_products`
4. Set **Signing mode** to: `Signed`
5. Under **Upload manipulations → Eager transformations**, add this string:
   ```
   l_text:Arial_28_bold:Lawluxe Nails,co_white,o_50,g_south_east,x_10,y_10/fl_layer_apply
   ```
6. Save the preset

Then write the signed upload API route:

```typescript
// app/api/upload/route.ts
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSignedUploadParams } from '@/lib/cloudinary'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const params = getSignedUploadParams()
  return Response.json(params)
}
```

---

## TASK 22 — TypeScript check

Run:
```bash
pnpm tsc --noEmit
```

Fix every TypeScript error before continuing. Do not proceed with any errors remaining.

---

## TASK 23 — GitHub setup

```bash
git init
git add .
git commit -m "feat: Phase 1 — foundation, config, auth, Supabase migration"
```

Then ask the developer to create a new GitHub repository named `lawluxe-nails` (private), and run:

```bash
git remote add origin https://github.com/THEIR_USERNAME/lawluxe-nails.git
git branch -M main
git push -u origin main
```

Confirm `.env.local` is NOT in the repository.

---

## TASK 24 — Vercel deployment

Ask the developer to:

1. Go to [vercel.com](https://vercel.com) → **Add New → Project**
2. Import the `lawluxe-nails` GitHub repository
3. Framework preset will auto-detect as **Next.js** — leave all defaults
4. Before clicking Deploy, add these environment variables:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `NEXTAUTH_SECRET` | A random string of 32+ characters |
| `NEXTAUTH_URL` | The Vercel preview URL (fill in after first deploy) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `2347042505062` |

5. Click **Deploy**
6. After deployment, copy the Vercel URL and update `NEXTAUTH_URL` in the Vercel environment variables

---

## TASK 25 — Phase 1 Verification Checklist

Work through every item. Phase 1 is NOT complete until all are checked.

### Local
- [ ] `pnpm dev` starts without any errors in the terminal
- [ ] `localhost:3000` shows a cream-coloured page (`#FAF8F5` background)
- [ ] `localhost:3000` body text uses DM Sans (sans-serif)
- [ ] Visiting `localhost:3000/admin` redirects to `localhost:3000/admin/login`
- [ ] Admin login page renders: brand name, email field, password field, button
- [ ] Entering valid admin credentials redirects to `/admin`
- [ ] Admin dashboard page shows "Admin is set up and working"
- [ ] Entering wrong credentials shows "Invalid email or password"
- [ ] `pnpm tsc --noEmit` completes with zero errors

### Supabase
- [ ] All 10 tables visible in Table Editor
- [ ] `admin_users` table has one row (the seeded admin)
- [ ] `scripts/seed-admin.ts` has been deleted

### Cloudinary
- [ ] Upload preset `lawluxe_products` exists in dashboard
- [ ] Preset is set to Signed mode
- [ ] Watermark transformation string is saved on the preset

### GitHub
- [ ] Repository exists, initial commit is pushed to `main`
- [ ] `.env.local` is NOT visible in the repository

### Vercel
- [ ] Build completed successfully (green checkmark)
- [ ] All 9 environment variables are set
- [ ] Live URL loads a cream-coloured page
- [ ] Live URL `/admin` redirects to `/admin/login`

---

## PHASE 1 COMPLETE

When every checklist item above is ticked, reply with exactly:

> **Phase 1 complete.**
> - Local dev server: `localhost:3000` ✓ cream background confirmed
> - Admin login: `/admin/login` renders and works ✓
> - Supabase: 10 tables created, admin user seeded ✓
> - Cloudinary: `lawluxe_products` preset with watermark configured ✓
> - GitHub: pushed to `main`, `.env.local` excluded ✓
> - Vercel: live at [URL] ✓
>
> Ready to begin Phase 2.