# Lawluxe Nails — Phase 1 Setup Prompt

> **Scope:** This prompt covers Phase 1 of the implementation plan only.
> **Goal:** By the end of this prompt, the project must be running at `localhost:3000`, Supabase tables must be created, NextAuth must be protecting `/admin` routes, and a Vercel preview URL must be live.
> **Starting point:** Only a `doc/` folder exists in the current working directory.

---

## BEFORE YOU WRITE A SINGLE LINE OF CODE

Read all three documents in the `doc/` folder in this exact order:

1. `doc/PRD.md` — understand the business, all features, and the full database schema
2. `doc/IMPLEMENTATION_PLAN.md` — understand the folder structure, all code patterns, the SQL migration, and the Cloudinary setup
3. `doc/UI_DESIGN_SYSTEM.md` — understand every visual rule: colors, fonts, spacing, components, and page layouts

Do not proceed past this point until you have read all three files completely. Every decision in this project is already made in those documents. Your job is to execute them exactly, not to invent anything new.

---

## PHASE 1 — FIVE DELIVERABLES

Phase 1 is complete only when ALL five of the following are true:

- [ ] `pnpm dev` runs without errors at `http://localhost:3000`
- [ ] All Supabase tables exist (verified by running a test query)
- [ ] Cloudinary upload preset `lawluxe_products` is configured with the watermark transformation
- [ ] Visiting `/admin` redirects to `/login` when not authenticated, and the login page renders correctly
- [ ] A Vercel preview URL is live and the app deploys without build errors

Work through the tasks below in order. Do not skip ahead.

---

## TASK 1 — Scaffold the Next.js Project

Run this command in the current working directory (where `doc/` already exists). Using `.` ensures the Next.js app is created in-place alongside the `doc/` folder:

```bash
pnpm create next-app@latest . \
  --typescript \
  --tailwind \
  --app \
  --src-dir=false \
  --import-alias="@/*" \
  --no-git
```

Accept all prompts with their defaults. After the command completes, confirm:
- `package.json` exists in the current directory
- `app/` directory was created
- `doc/` folder is still present and untouched

---

## TASK 2 — Install All Dependencies

```bash
pnpm add @supabase/supabase-js next-auth@4 zustand cloudinary lucide-react yet-another-react-lightbox

pnpm add -D @types/bcryptjs bcryptjs
```

**What each package is for:**
- `@supabase/supabase-js` — database client for all data queries
- `next-auth@4` — authentication for the admin dashboard
- `zustand` — cart state management (used in Phase 2)
- `cloudinary` — server-side SDK for signed image uploads
- `lucide-react` — the only icon library used in this project
- `yet-another-react-lightbox` — gallery lightbox (Phase 3)
- `bcryptjs` + `@types/bcryptjs` — password hashing for admin credentials

Do not install any other packages. If you think you need something additional, stop and ask first.

---

## TASK 3 — Create the Complete Folder Structure

Create every folder and file listed below. For all page and component files, write a minimal valid placeholder export — do NOT write implementation logic in this phase. API route files should export an empty `GET` function that returns `Response.json({ ok: true })` as a placeholder.

```
app/
  (public)/
    layout.tsx
    page.tsx
    shop/
      page.tsx
      [slug]/
        page.tsx
    cart/
      page.tsx
    booking/
      page.tsx
    gallery/
      page.tsx
    about/
      page.tsx

  admin/
    layout.tsx
    page.tsx
    products/
      page.tsx
    orders/
      page.tsx
    schedule/
      page.tsx
    pricing/
      page.tsx
    specialists/
      page.tsx
    testimonials/
      page.tsx

  api/
    auth/
      [...nextauth]/
        route.ts
    products/
      route.ts
      [id]/
        route.ts
    orders/
      route.ts
      [id]/
        route.ts
    bookings/
      route.ts
    slots/
      route.ts
      [id]/
        route.ts
    specialists/
      route.ts
      [id]/
        route.ts
    testimonials/
      route.ts
      [id]/
        route.ts
    upload/
      route.ts

  login/
    page.tsx

  layout.tsx        ← root layout (implement fully in Task 6)
  globals.css       ← global styles (implement fully in Task 7)

components/
  ui/
    Button.tsx
    Input.tsx
    Badge.tsx
    Modal.tsx
    Spinner.tsx
  layout/
    Navbar.tsx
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
    ProductGrid.tsx
    CategoryFilter.tsx
    CustomisationPicker.tsx
  cart/
    CartItem.tsx
    CartSummary.tsx
    WhatsAppButton.tsx
  booking/
    SlotPicker.tsx
    BookingForm.tsx
  gallery/
    GalleryGrid.tsx
  shared/
    CollageImageBlock.tsx
    SpecialistCard.tsx
    TestimonialCard.tsx
  admin/
    DataTable.tsx
    ImageUploader.tsx
    ProductForm.tsx
    SlotCalendar.tsx
    OrderStatusBadge.tsx
    SpecialistForm.tsx
    TestimonialForm.tsx

lib/
  supabase.ts
  supabase-server.ts
  cloudinary.ts
  whatsapp.ts
  auth.ts
  utils.ts

store/
  cart.ts

types/
  index.ts

middleware.ts
next.config.ts
tailwind.config.ts   ← already exists, will be replaced in Task 8
.env.local
```

**Minimal placeholder pattern for page files:**
```typescript
// Example: app/(public)/shop/page.tsx
export default function ShopPage() {
  return <div>Shop — coming in Phase 2</div>
}
```

**Minimal placeholder pattern for component files:**
```typescript
// Example: components/ui/Button.tsx
export default function Button() {
  return null
}
```

**Minimal placeholder pattern for lib files:**
```typescript
// Example: lib/cloudinary.ts
export {}
```

**Minimal placeholder pattern for placeholder API routes:**
```typescript
// Example: app/api/products/route.ts
export async function GET() {
  return Response.json({ ok: true })
}
```

---

## TASK 4 — Write `types/index.ts`

This file defines every TypeScript type used across the entire project. Write it in full now — it has no dependencies and everything else will import from it.

```typescript
// types/index.ts

// ─── Database entities ────────────────────────────────────────────────────────

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  category: 'press-on' | 'kit' | 'custom' | 'service'
  base_price: number
  images: string[]
  is_available: boolean
  is_featured: boolean
  created_at: string
}

export interface CustomisationOption {
  id: string
  product_id: string
  option_type: 'size' | 'shape' | 'colour' | 'length'
  label: string
  price_modifier: number
}

export interface Order {
  id: string
  order_number: string
  customer_name: string
  customer_phone: string
  items: CartItem[]
  total_price: number
  status: 'pending' | 'confirmed' | 'completed'
  created_at: string
}

export interface Slot {
  id: string
  date: string
  start_time: string
  end_time: string
  is_available: boolean
  service_type: string | null
}

export interface Booking {
  id: string
  customer_name: string
  customer_phone: string
  service_type: 'manicure' | 'pedicure' | 'wig_revamp' | 'wigging'
  slot_id: string
  status: 'pending' | 'confirmed' | 'completed'
  notes: string | null
  created_at: string
}

export interface GalleryImage {
  id: string
  cloudinary_url: string
  caption: string | null
  created_at: string
}

export interface Specialist {
  id: string
  name: string
  role: string
  photo_url: string
  display_order: number
  created_at: string
}

export interface Testimonial {
  id: string
  customer_name: string
  location: string | null
  quote: string
  avatar_url: string | null
  is_visible: boolean
  display_order: number
  created_at: string
}

// ─── App-level types ─────────────────────────────────────────────────────────

export interface CartItem {
  product: Product
  selectedOptions: Record<string, string>
  quantity: number
  unitPrice: number
}

export interface OrderPayload {
  customer_name: string
  customer_phone: string
  items: CartItem[]
  total_price: number
}

export interface ProductWithOptions extends Product {
  options: CustomisationOption[]
}
```

---

## TASK 5 — Write All `lib/` Files

Write each file below in full. These are foundation utilities that every other file will import.

### `lib/utils.ts`

```typescript
export function formatPrice(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`
}

export function generateSlug(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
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

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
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
  OrderPayload,
} from '@/types'

const supabaseUrl  = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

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
  return data ?? []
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
  return data ?? []
}

export async function getProductBySlug(slug: string): Promise<ProductWithOptions | null> {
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

  return { ...product, options: options ?? [] }
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export async function createOrder(payload: OrderPayload): Promise<{ orderNumber: string }> {
  // Generate a sequential order number using the DB sequence
  const count = await supabase.from('orders').select('id', { count: 'exact', head: true })
  const nextNum = ((count.count ?? 0) + 1).toString().padStart(5, '0')
  const orderNumber = `LLN-${nextNum}`

  const { error } = await supabase.from('orders').insert({
    order_number:   orderNumber,
    customer_name:  payload.customer_name,
    customer_phone: payload.customer_phone,
    items:          payload.items,
    total_price:    payload.total_price,
    status:         'pending',
  })

  if (error) throw error
  return { orderNumber }
}

// ─── Gallery ─────────────────────────────────────────────────────────────────

export async function getGalleryImages(limit?: number): Promise<GalleryImage[]> {
  let query = supabase
    .from('gallery_images')
    .select('*')
    .order('created_at', { ascending: false })

  if (limit) query = query.limit(limit)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

// ─── Specialists ─────────────────────────────────────────────────────────────

export async function getSpecialists(): Promise<Specialist[]> {
  const { data, error } = await supabase
    .from('specialists')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) throw error
  return data ?? []
}

// ─── Testimonials ────────────────────────────────────────────────────────────

export async function getTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_visible', true)
    .order('display_order', { ascending: true })

  if (error) throw error
  return data ?? []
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
      name: 'credentials',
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

        const passwordMatch = await bcrypt.compare(
          credentials.password,
          user.password_hash,
        )
        if (!passwordMatch) return null

        return { id: user.id, email: user.email }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages:   { signIn: '/login'  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id
      return token
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).id = token.id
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
  items:          CartItem[]
  totalPrice:     number
  customerName:   string
  customerPhone:  string
  orderNumber:    string
}

export function buildWhatsAppURL(order: OrderSummary): string {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER

  const itemLines = order.items
    .map((item) => {
      const optionStr = Object.entries(item.selectedOptions)
        .map(([key, val]) => `${key}: ${val}`)
        .join(' | ')
      return `• ${item.quantity}x ${item.product.name}\n  → ${optionStr}`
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

## TASK 6 — Write `app/layout.tsx`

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
  description: 'Shop custom press-on nails, nail kits, and book nail services. Premium nail care in Nigeria.',
  openGraph: {
    title:       'Lawluxe Nails',
    description: 'Luxury custom nails. Shop press-ons, book services.',
    type:        'website',
  },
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

## TASK 7 — Write `app/globals.css`

Replace the entire contents of `app/globals.css` with the following. Copy it exactly — every line matters:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=DM+Sans:wght@300;400;500&display=swap');

:root {
  /* ─── Brand tokens ─────────────────────────────────── */
  --color-navy:        #1A1A2E;
  --color-navy-light:  #252540;
  --color-navy-muted:  #2E2E4A;
  --color-gold:        #C9A96E;
  --color-gold-light:  #D9BF94;
  --color-gold-dark:   #A8843E;
  --color-cream:       #FAF8F5;
  --color-cream-dark:  #F0EDE8;

  /* ─── Neutrals ─────────────────────────────────────── */
  --color-white:       #FFFFFF;
  --color-gray-100:    #F5F4F1;
  --color-gray-200:    #E8E6E1;
  --color-gray-300:    #CCC9C2;
  --color-gray-400:    #A8A49C;
  --color-gray-500:    #6B6A6A;
  --color-gray-600:    #4A4A4A;
  --color-gray-700:    #333333;
  --color-gray-800:    #1E1E1E;

  /* ─── Semantic ─────────────────────────────────────── */
  --color-text-primary:    var(--color-navy);
  --color-text-secondary:  var(--color-gray-500);
  --color-text-muted:      var(--color-gray-400);
  --color-text-inverse:    var(--color-cream);
  --color-bg-primary:      var(--color-cream);
  --color-bg-secondary:    var(--color-white);
  --color-bg-dark:         var(--color-navy);
  --color-border:          var(--color-gray-200);
  --color-border-strong:   var(--color-gray-300);

  /* ─── Status ───────────────────────────────────────── */
  --color-success:     #2D6A4F;
  --color-success-bg:  #EAF4EE;
  --color-warning:     #B7791F;
  --color-warning-bg:  #FEF3C7;
  --color-error:       #C0392B;
  --color-error-bg:    #FDEDED;

  /* ─── WhatsApp ─────────────────────────────────────── */
  --color-whatsapp:      #25D366;
  --color-whatsapp-dark: #1DA851;

  /* ─── Shadows ──────────────────────────────────────── */
  --shadow-sm:    0 1px 3px rgba(26,26,46,0.06), 0 1px 2px rgba(26,26,46,0.04);
  --shadow-md:    0 4px 16px rgba(26,26,46,0.08), 0 2px 6px rgba(26,26,46,0.05);
  --shadow-hover: 0 8px 24px rgba(26,26,46,0.12), 0 4px 8px rgba(26,26,46,0.06);

  /* ─── Motion ───────────────────────────────────────── */
  --duration-fast:   150ms;
  --duration-normal: 250ms;
  --duration-slow:   400ms;
  --ease-out:        cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out:     cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring:     cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* ─── Base styles ────────────────────────────────────── */
html {
  font-family: var(--font-body), system-ui, sans-serif;
  color: var(--color-navy);
  background-color: var(--color-cream);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ─── Scrollbar ──────────────────────────────────────── */
::-webkit-scrollbar              { width: 6px; height: 6px; }
::-webkit-scrollbar-track        { background: transparent; }
::-webkit-scrollbar-thumb        { background: #CCC9C2; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover  { background: #A8A49C; }

.scrollbar-none::-webkit-scrollbar { display: none; }
.scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }

/* ─── Skeleton shimmer ───────────────────────────────── */
@keyframes shimmer {
  0%   { background-position: -200% 0; }
  100% { background-position:  200% 0; }
}

.skeleton {
  background: linear-gradient(90deg, #E8E6E1 25%, #F0EDE8 50%, #E8E6E1 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite linear;
}

/* ─── Page load animation ────────────────────────────── */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0);    }
}

.animate-fade-in-up {
  animation: fadeInUp var(--duration-slow) var(--ease-out) both;
}

/* ─── Focus ring ─────────────────────────────────────── */
*:focus                { outline: none; }
*:focus-visible {
  outline: 2px solid var(--color-gold);
  outline-offset: 2px;
}

/* ─── Reduced motion ─────────────────────────────────── */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration:   0.01ms !important;
    transition-duration:  0.01ms !important;
  }
}

/* ─── Gold underline link utility ────────────────────── */
.link-gold {
  text-decoration: underline;
  text-decoration-color: transparent;
  text-underline-offset: 3px;
  transition: text-decoration-color var(--duration-fast);
}
.link-gold:hover {
  text-decoration-color: var(--color-gold);
}
```

---

## TASK 8 — Write `tailwind.config.ts`

Replace the entire contents of `tailwind.config.ts` with the following:

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy:          '#1A1A2E',
          'navy-light':  '#252540',
          'navy-muted':  '#2E2E4A',
          gold:          '#C9A96E',
          'gold-light':  '#D9BF94',
          'gold-dark':   '#A8843E',
          cream:         '#FAF8F5',
          'cream-dark':  '#F0EDE8',
        },
        gray: {
          100: '#F5F4F1',
          200: '#E8E6E1',
          300: '#CCC9C2',
          400: '#A8A49C',
          500: '#6B6A6A',
          600: '#4A4A4A',
          700: '#333333',
          800: '#1E1E1E',
        },
        status: {
          success:       '#2D6A4F',
          'success-bg':  '#EAF4EE',
          warning:       '#B7791F',
          'warning-bg':  '#FEF3C7',
          error:         '#C0392B',
          'error-bg':    '#FDEDED',
        },
        whatsapp: {
          DEFAULT: '#25D366',
          dark:    '#1DA851',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body:    ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        sm:          '0 1px 3px rgba(26,26,46,0.06), 0 1px 2px rgba(26,26,46,0.04)',
        md:          '0 4px 16px rgba(26,26,46,0.08), 0 2px 6px rgba(26,26,46,0.05)',
        hover:       '0 8px 24px rgba(26,26,46,0.12), 0 4px 8px rgba(26,26,46,0.06)',
        'gold-glow': '0 0 0 3px rgba(201,169,110,0.25)',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'spring':   'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      transitionDuration: {
        '150': '150ms',
        '250': '250ms',
        '400': '400ms',
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)'    },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.4s cubic-bezier(0.16,1,0.3,1) both',
        shimmer:      'shimmer 1.5s infinite linear',
      },
    },
  },
  plugins: [],
}

export default config
```

---

## TASK 9 — Write `next.config.ts`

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

## TASK 10 — Write `middleware.ts`

```typescript
import { withAuth } from 'next-auth/middleware'

export default withAuth({
  pages: {
    signIn: '/login',
  },
})

export const config = {
  matcher: ['/admin/:path*'],
}
```

---

## TASK 11 — Write `store/cart.ts`

```typescript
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

## TASK 12 — Wire Up NextAuth API Route

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth'

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

---

## TASK 13 — Build the Admin Login Page

This is the page users are redirected to when they try to access `/admin` without a session. It must be fully functional — not a placeholder.

Build it using the exact classes from `doc/UI_DESIGN_SYSTEM.md`. The page lives at `app/login/page.tsx`.

Rules from the design system that apply here:
- Page background: `bg-brand-cream`
- Card: `bg-white rounded-xl shadow-md` — centred on the page
- Heading: `font-display` (Playfair Display)
- Inputs: use the exact class string from §9.2 of the design system
- Primary button: use the exact class string from §9.1 — primary variant
- Error message: `font-body text-xs text-status-error`

```typescript
// app/login/page.tsx
'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    setLoading(false)

    if (result?.error) {
      setError('Invalid email or password. Please try again.')
    } else {
      router.push('/admin')
    }
  }

  return (
    <main className="min-h-screen bg-brand-cream flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-md w-full max-w-md p-8">

        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
            Lawluxe Nails
          </h1>
          <p className="font-body text-sm text-gray-400 mt-1">Admin Dashboard</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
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
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow disabled:bg-gray-100 disabled:text-gray-400"
            />
          </div>

          {/* Password */}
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
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow disabled:bg-gray-100 disabled:text-gray-400"
            />
          </div>

          {/* Error message */}
          {error && (
            <p className="font-body text-xs text-status-error" role="alert">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 ease-out-expo hover:bg-brand-navy-light hover:border-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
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

## TASK 14 — Build the Admin Layout Placeholder

The admin layout needs to exist with session protection so the middleware redirect can be tested. Write a minimal but functional version now — the full sidebar will be built in Phase 4.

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
  if (!session) redirect('/login')

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Minimal topbar — full sidebar built in Phase 4 */}
      <header className="h-16 bg-brand-navy flex items-center px-6">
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

```typescript
// app/admin/page.tsx
export default function AdminDashboard() {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm">
      <h1 className="font-display text-2xl font-medium text-brand-navy">
        Dashboard
      </h1>
      <p className="font-body text-sm text-gray-500 mt-2">
        Phase 4 will build out the full dashboard. Setup is working correctly.
      </p>
    </div>
  )
}
```

---

## TASK 15 — Create `.env.local`

Create `.env.local` in the project root with the following template. Leave all values as placeholders — do not fill in real credentials:

```bash
# ─── Supabase ────────────────────────────────────────────────────────────────
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# ─── Cloudinary ──────────────────────────────────────────────────────────────
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# ─── NextAuth ────────────────────────────────────────────────────────────────
NEXTAUTH_SECRET=generate-a-random-string-of-at-least-32-characters
NEXTAUTH_URL=http://localhost:3000

# ─── Admin (initial seed only — not used at runtime) ─────────────────────────
ADMIN_EMAIL=admin@lawluxenails.com
ADMIN_PASSWORD_HASH=will-be-set-after-seeding

# ─── WhatsApp ────────────────────────────────────────────────────────────────
NEXT_PUBLIC_WHATSAPP_NUMBER=2347042505062
```

Then confirm `.env.local` is listed in `.gitignore`. If it is not, add it.

---

## TASK 16 — First Compile Check

Run the dev server and fix any errors before proceeding:

```bash
pnpm dev
```

**Expected result:** The app starts at `http://localhost:3000` without crashing.

Fix any TypeScript or module resolution errors. The most common issues at this stage are:
- Missing `export default` on placeholder files
- Import paths that don't resolve (check `@/` alias is in `tsconfig.json`)
- `next-auth` type augmentation warnings — these can be ignored at this stage

Do not proceed to Task 17 until `pnpm dev` runs cleanly.

---

## TASK 17 — Supabase Setup

This task requires the developer to have created a Supabase account and project. If the `.env.local` Supabase variables are still placeholders, pause here and ask the developer to provide the Supabase URL, anon key, and service role key before continuing.

Once the credentials are in `.env.local`:

**Step 1 — Run the database migration**

Go to the Supabase dashboard → SQL Editor → New query. Copy and run the following SQL exactly as written:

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

-- Specialists
create table specialists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  photo_url text not null,
  display_order integer default 0,
  created_at timestamptz default now()
);

-- Testimonials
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

**Step 2 — Verify tables were created**

In the Supabase dashboard → Table Editor, confirm you can see all 9 tables:
`products`, `customisation_options`, `orders`, `slots`, `bookings`, `gallery_images`, `specialists`, `testimonials`, `admin_users`

**Step 3 — Seed the admin user**

Create a temporary file `scripts/seed-admin.ts` in the project root:

```typescript
// scripts/seed-admin.ts
// Run once: npx tsx scripts/seed-admin.ts
// Delete this file after running.

import bcrypt from 'bcryptjs'
import { createClient } from '@supabase/supabase-js'

// Replace with actual values before running
const SUPABASE_URL         = 'https://your-project.supabase.co'
const SUPABASE_SERVICE_KEY = 'your-service-role-key'
const ADMIN_EMAIL          = 'admin@lawluxenails.com'
const ADMIN_PASSWORD       = 'choose-a-strong-password'

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

async function seed() {
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12)

  const { error } = await supabase
    .from('admin_users')
    .insert({ email: ADMIN_EMAIL, password_hash: hash })

  if (error) {
    console.error('Error seeding admin user:', error.message)
    process.exit(1)
  }

  console.log(`✓ Admin user created: ${ADMIN_EMAIL}`)
  console.log('Delete scripts/seed-admin.ts now.')
}

seed()
```

Ask the developer to fill in their actual Supabase credentials and chosen admin password, then run:

```bash
npx tsx scripts/seed-admin.ts
```

After it runs successfully, delete `scripts/seed-admin.ts` — it should never be committed.

---

## TASK 18 — Cloudinary Setup

This task requires the developer to have created a Cloudinary account. If the `.env.local` Cloudinary variables are still placeholders, pause here and ask the developer to provide their cloud name, API key, and API secret.

**Step 1 — Create the upload preset**

In the Cloudinary dashboard:
1. Go to **Settings → Upload → Upload presets**
2. Click **Add upload preset**
3. Set **Preset name** to exactly: `lawluxe_products`
4. Set **Signing mode** to: `Signed`
5. Under **Upload manipulations → Eager transformations**, add this string exactly:

```
l_text:Arial_28_bold:Lawluxe Nails,co_white,o_50,g_south_east,x_10,y_10/fl_layer_apply
```

6. Save the preset

This transformation overlays the text "Lawluxe Nails" in white at 50% opacity, anchored to the bottom-right corner of every uploaded image.

**Step 2 — Write the signed upload API route**

Now write the full implementation of the upload route (no longer a placeholder):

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

## TASK 19 — GitHub Setup

```bash
# Initialise git (if not already initialised)
git init

# Create .gitignore entries (confirm these are present)
# .env.local, node_modules, .next, scripts/seed-admin.ts

# Stage everything
git add .

# Initial commit
git commit -m "feat: Phase 1 scaffold — Next.js, Tailwind, NextAuth, Supabase schema, Cloudinary config"
```

Then:
1. Create a new repository on GitHub named `lawluxe-nails` (private)
2. Run the commands GitHub provides to push to the remote:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/lawluxe-nails.git
   git branch -M main
   git push -u origin main
   ```

---

## TASK 20 — Vercel Deployment

1. Go to [vercel.com](https://vercel.com) and click **Add New → Project**
2. Import the `lawluxe-nails` GitHub repository
3. Framework preset will auto-detect as **Next.js** — leave all build settings as default
4. Before clicking **Deploy**, add all environment variables under **Environment Variables**:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API secret |
| `NEXTAUTH_SECRET` | A random string of 32+ characters |
| `NEXTAUTH_URL` | The Vercel preview URL (e.g. `https://lawluxe-nails.vercel.app`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `2347042505062` |

5. Click **Deploy**
6. Wait for the build to complete — fix any build errors before moving on
7. Copy the Vercel preview URL

---

## TASK 21 — Phase 1 Verification

Work through each item in this checklist. Do not declare Phase 1 complete until every box is ticked.

### Local verification
- [ ] `pnpm dev` runs without errors
- [ ] `http://localhost:3000` loads (even if it just shows a blank cream background)
- [ ] Visiting `http://localhost:3000/admin` redirects to `http://localhost:3000/login`
- [ ] The login page renders correctly: brand name, email input, password input, sign in button
- [ ] Entering correct admin credentials (from the seed script) redirects to `/admin`
- [ ] Entering wrong credentials shows the error message "Invalid email or password"
- [ ] `pnpm run build` completes without TypeScript errors

### Supabase verification
- [ ] All 9 tables are visible in the Supabase Table Editor
- [ ] The `admin_users` table contains one row (the seeded admin)
- [ ] `scripts/seed-admin.ts` has been deleted from the project

### Cloudinary verification
- [ ] The `lawluxe_products` upload preset exists in the Cloudinary dashboard
- [ ] The preset is set to Signed mode
- [ ] The watermark transformation string is saved on the preset

### GitHub verification
- [ ] The repository exists on GitHub
- [ ] The initial commit is pushed to `main`
- [ ] `.env.local` is NOT in the repository (check that `.gitignore` has it)

### Vercel verification
- [ ] The project is connected to the GitHub repository
- [ ] All 9 environment variables are set in Vercel
- [ ] The Vercel build passes (`pnpm run build` succeeds in CI)
- [ ] The live Vercel URL loads without errors
- [ ] Visiting `https://your-preview-url.vercel.app/admin` redirects to `/login`

---

## PHASE 1 COMPLETE

When all 21 checklist items above are ticked, reply with:

> **Phase 1 complete.**
> - Local dev server: `http://localhost:3000` ✓
> - Supabase: 9 tables created, admin user seeded ✓
> - Cloudinary: `lawluxe_products` preset with watermark configured ✓
> - NextAuth: `/admin` protected, `/login` page working ✓
> - GitHub: pushed to `main` ✓
> - Vercel: live at `[preview URL]` ✓
>
> Ready to begin Phase 2 — Customer Shop & Cart.

---

## AGENT RULES

1. **Use `pnpm` for all package operations.** Never use `npm` or `yarn`.
2. **Read all three `doc/` files before writing any code.** No exceptions.
3. **Do not install packages not listed in Task 2.** Ask first if you think you need something extra.
4. **Do not make visual decisions.** Every color, font, spacing value, and component class is in `doc/UI_DESIGN_SYSTEM.md`. Follow it exactly.
5. **Use the App Router pattern throughout.** No Pages Router. No `getServerSideProps`. Server components by default, `'use client'` only when you need state or browser APIs.
6. **No `any` types** except the one explicitly noted in `lib/auth.ts` for `session.user`.
7. **When you need a real credential** (Supabase URL, Cloudinary key, etc.) and it is still a placeholder in `.env.local`, stop and ask the developer to provide it before continuing.
8. **Do not move to Phase 2** until every item in the Task 21 checklist is confirmed.