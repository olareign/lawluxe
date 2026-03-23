# Lawluxe Nails — Phase 4 Agent Prompt
# Admin Dashboard — Full CRUD for All 12 Content Types

---

## YOUR ROLE

You are continuing the Lawluxe Nails build. Phases 1–3 are complete. The full customer-facing site works: homepage, shop, cart, WhatsApp orders, booking, gallery, about, services, reviews, FAQ, location, pricing. Customer auth is working.

Phase 4 builds the complete admin dashboard so the business owner can manage all content without touching code.

Execute every task completely and in order. Do not skip, summarise, or ask for confirmation. Only stop when a task explicitly requires external input.

---

## READ BEFORE WRITING ANY CODE

Read these files before Task 1:

1. `doc/PRD.md` — §8 admin pages list, §10 DB schema (all 14 tables)
2. `doc/IMPLEMENTATION_PLAN.md` — Phase 4 task list
3. `doc/UI_DESIGN_SYSTEM.md` — §7.12 status badges, §7.13 admin sidebar, §8.12 admin shell layout

---

## ABSOLUTE RULES

1. **`'use client'` is the first line** of every component using hooks
2. **All admin writes use `createServerSupabaseClient()`** (service role key) via API routes — never the anon key
3. **All admin API routes must check `role === 'admin'`** before doing anything — return 401 if not
4. **Never use `@apply` in CSS** — all Tailwind in JSX `className` props
5. **Never use `next/image` with local paths** — `<img>` for Cloudinary/Unsplash URLs
6. **`params` must be `await`ed** in Next.js 15 API route handlers
7. **Do not touch any public-facing pages or components** — only `app/admin/`, `components/admin/`, and `app/api/` files
8. **`pnpm tsc --noEmit` after every task** — fix every error before proceeding
9. **Cloudinary uploads use signed params** from `GET /api/upload` — never expose API secret client-side

---

## PHASE 4 GOAL

When complete:
- Admin sidebar with all 12 nav links, active state, logout
- Dashboard: stats cards + recent orders table
- Products: full CRUD + Cloudinary image upload
- Orders: table + status updates
- Schedule: create/delete slots + availability toggle
- Bookings: table + status updates
- Gallery: Cloudinary upload + delete
- Specialists: CRUD + photo upload
- Testimonials: CRUD + visibility toggle
- Services: CRUD + image upload
- Pricing: inline editable price rows per category
- FAQs: CRUD + visibility toggle
- Location: single-form edit + map preview + opening hours editor
- `pnpm run build` passes with zero errors

---

## TASK 1 — Verify Phase 3 is intact

```bash
pnpm dev 2>&1 | grep -v "MallocStackLogging"
```

Confirm:
- `localhost:3000` — homepage loads correctly
- `localhost:3000/register` and `/login` — auth pages render
- `localhost:3000/booking` — redirects to login when not authenticated
- `localhost:3000/admin` — redirects to `/admin/login`
- `/admin/login` — renders and works with admin credentials

Fix anything broken before continuing.

---

## TASK 2 — Build shared admin UI helpers

These small components are used across every admin panel.

### `components/admin/StatusBadge.tsx`

```typescript
// components/admin/StatusBadge.tsx
import { cn } from '@/lib/utils'

type Status = 'pending' | 'confirmed' | 'completed' | 'cancelled'

const styles: Record<Status, string> = {
  pending:   'bg-yellow-50 text-yellow-700 border border-yellow-200',
  confirmed: 'bg-blue-50   text-blue-700   border border-blue-200',
  completed: 'bg-green-50  text-green-700  border border-green-200',
  cancelled: 'bg-red-50    text-red-700    border border-red-200',
}

export default function StatusBadge({ status }: { status: string }) {
  const s = (status ?? 'pending') as Status
  return (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize',
      styles[s] ?? styles.pending,
    )}>
      {s}
    </span>
  )
}
```

### `components/admin/ConfirmDialog.tsx`

```typescript
// components/admin/ConfirmDialog.tsx
'use client'

interface Props {
  message:   string
  onConfirm: () => void
  onCancel:  () => void
  loading?:  boolean
}

export default function ConfirmDialog({ message, onConfirm, onCancel, loading }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-md w-full max-w-sm p-6">
        <p className="font-body text-sm text-brand-navy mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-md font-body text-sm font-medium text-gray-500 border border-gray-200 hover:bg-gray-50 transition-colors duration-150"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded-md font-body text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-colors duration-150 disabled:opacity-40"
          >
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
```

### `components/admin/ImageUploader.tsx`

Used for Cloudinary signed uploads across products, gallery, specialists, services.

```typescript
// components/admin/ImageUploader.tsx
'use client'

import { useState, useRef } from 'react'
import { Upload, X } from 'lucide-react'

interface Props {
  currentUrl?: string | null
  onUpload:    (url: string) => void
  label?:      string
  folder?:     string
}

export default function ImageUploader({ currentUrl, onUpload, label = 'Upload Image', folder = 'lawluxe' }: Props) {
  const [loading,   setLoading]   = useState(false)
  const [preview,   setPreview]   = useState<string | null>(currentUrl ?? null)
  const [error,     setError]     = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.')
      return
    }
    setLoading(true)
    setError('')
    try {
      // Get signed upload params from our API
      const paramsRes = await fetch('/api/upload')
      if (!paramsRes.ok) throw new Error('Failed to get upload params')
      const { signature, timestamp, cloudName, apiKey } = await paramsRes.json()

      const formData = new FormData()
      formData.append('file',           file)
      formData.append('upload_preset',  'lawluxe_products')
      formData.append('signature',      signature)
      formData.append('timestamp',      String(timestamp))
      formData.append('api_key',        apiKey)
      formData.append('folder',         folder)

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: 'POST', body: formData },
      )
      const data = await uploadRes.json()
      if (!uploadRes.ok) throw new Error(data.error?.message ?? 'Upload failed')

      setPreview(data.secure_url)
      onUpload(data.secure_url)
    } catch (err: any) {
      setError(err.message ?? 'Upload failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <p className="block font-body text-sm font-medium text-brand-navy mb-1.5">{label}</p>

      {preview ? (
        <div className="relative inline-block">
          <img src={preview} alt="Preview" className="w-32 h-32 object-cover rounded-lg border border-gray-200" />
          <button
            type="button"
            onClick={() => { setPreview(null); onUpload('') }}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600"
            aria-label="Remove image"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="flex flex-col items-center justify-center w-32 h-32 rounded-lg border-2 border-dashed border-gray-200 hover:border-brand-gold transition-colors duration-150 cursor-pointer disabled:opacity-40"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Upload className="w-5 h-5 text-gray-400 mb-1" />
              <span className="font-body text-xs text-gray-400">Click to upload</span>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      {error && <p className="mt-1.5 font-body text-xs text-status-error">{error}</p>}
    </div>
  )
}
```

---

## TASK 3 — Build `components/admin/AdminSidebar.tsx`

```typescript
// components/admin/AdminSidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  LayoutDashboard, Package, ShoppingCart, Calendar, BookOpen,
  Image, Users, Star, Wrench, DollarSign, HelpCircle, MapPin, LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { label: 'Dashboard',    href: '/admin',                icon: LayoutDashboard },
  { label: 'Products',     href: '/admin/products',       icon: Package         },
  { label: 'Orders',       href: '/admin/orders',         icon: ShoppingCart    },
  { label: 'Schedule',     href: '/admin/schedule',       icon: Calendar        },
  { label: 'Bookings',     href: '/admin/bookings',       icon: BookOpen        },
  { label: 'Gallery',      href: '/admin/gallery',        icon: Image           },
  { label: 'Specialists',  href: '/admin/specialists',    icon: Users           },
  { label: 'Testimonials', href: '/admin/testimonials',   icon: Star            },
  { label: 'Services',     href: '/admin/services',       icon: Wrench          },
  { label: 'Pricing',      href: '/admin/pricing',        icon: DollarSign      },
  { label: 'FAQs',         href: '/admin/faqs',           icon: HelpCircle      },
  { label: 'Location',     href: '/admin/location',       icon: MapPin          },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  function isActive(href: string) {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-brand-navy flex flex-col z-30">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10 flex-shrink-0">
        <p className="font-display text-lg font-semibold text-brand-cream tracking-tight">
          Lawluxe Nails
        </p>
        <p className="font-body text-xs text-brand-cream/40 mt-0.5">Admin Dashboard</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 scrollbar-none" aria-label="Admin navigation">
        {navItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'mx-3 px-3 py-2.5 rounded-md flex items-center gap-3 font-body text-sm font-medium transition-colors duration-150 mb-0.5',
              isActive(href)
                ? 'text-brand-navy bg-brand-gold'
                : 'text-brand-cream/60 hover:text-brand-cream hover:bg-white/5',
            )}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-6 py-5 border-t border-white/10 flex-shrink-0">
        <button
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
          className="flex items-center gap-3 font-body text-sm font-medium text-brand-cream/60 hover:text-brand-cream transition-colors duration-150 w-full"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
```

---

## TASK 4 — Rebuild `app/admin/layout.tsx`

Replace the existing minimal layout with the full sidebar + topbar shell.

```typescript
// app/admin/layout.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/admin/AdminSidebar'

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
      <AdminSidebar />
      <div className="ml-64">
        <main className="p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
```

After saving, visit `localhost:3000/admin` and confirm:
- Sidebar renders on the left with all 12 nav items
- "Dashboard" link is active (gold background)
- Content area shows the existing dashboard stub
- Sign Out button is at the bottom of the sidebar

---

## TASK 5 — Build the Admin Dashboard (`app/admin/page.tsx`)

```typescript
// app/admin/page.tsx
import { createServerSupabaseClient } from '@/lib/supabase-server'
import StatusBadge from '@/components/admin/StatusBadge'
import { formatPrice } from '@/lib/utils'
import { ShoppingCart, BookOpen, Package, Users } from 'lucide-react'

async function getStats() {
  const supabase = createServerSupabaseClient()
  const now      = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const [
    { count: totalOrders  },
    { count: monthOrders  },
    { count: pendingBooks },
    { count: totalProds   },
    { count: totalCusts   },
    { data:  recentOrders },
  ] = await Promise.all([
    supabase.from('orders').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id', { count: 'exact', head: true }).gte('created_at', monthStart),
    supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('customers').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5),
  ])

  return {
    totalOrders:  totalOrders  ?? 0,
    monthOrders:  monthOrders  ?? 0,
    pendingBooks: pendingBooks ?? 0,
    totalProds:   totalProds   ?? 0,
    totalCusts:   totalCusts   ?? 0,
    recentOrders: recentOrders ?? [],
  }
}

export default async function AdminDashboard() {
  const stats = await getStats()

  const statCards = [
    { label: 'Total Orders',      value: stats.totalOrders,  sub: `${stats.monthOrders} this month`, icon: ShoppingCart, color: 'text-blue-600'   },
    { label: 'Pending Bookings',  value: stats.pendingBooks, sub: 'Awaiting confirmation',           icon: BookOpen,     color: 'text-yellow-600' },
    { label: 'Total Products',    value: stats.totalProds,   sub: 'In your shop',                    icon: Package,      color: 'text-green-600'  },
    { label: 'Total Customers',   value: stats.totalCusts,   sub: 'Registered accounts',             icon: Users,        color: 'text-purple-600' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Dashboard</h1>
        <p className="font-body text-sm text-gray-500 mt-1">Welcome back. Here&apos;s what&apos;s happening.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <p className="font-body text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</p>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="font-display text-3xl font-semibold text-brand-navy">{value}</p>
            <p className="font-body text-xs text-gray-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-display text-lg font-medium text-brand-navy">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Order ID', 'Customer', 'Phone', 'Total', 'Status', 'Date'].map((h) => (
                  <th key={h} className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center font-body text-sm text-gray-400">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                stats.recentOrders.map((order: any) => (
                  <tr key={order.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-4 py-3 font-body text-sm font-medium text-brand-navy">{order.order_number}</td>
                    <td className="px-4 py-3 font-body text-sm text-brand-navy">{order.customer_name}</td>
                    <td className="px-4 py-3 font-body text-sm text-gray-500">{order.customer_phone}</td>
                    <td className="px-4 py-3 font-body text-sm text-brand-navy">{formatPrice(order.total_price)}</td>
                    <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                    <td className="px-4 py-3 font-body text-xs text-gray-400 whitespace-nowrap">
                      {new Date(order.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
```

---

## TASK 6 — Build missing API route stubs needed by admin panels

These routes complete the API layer. Some already exist from Phase 2C — only create the ones that don't exist yet.

### `app/api/orders/[id]/route.ts`

```typescript
// app/api/orders/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  return session && (session.user as any)?.role === 'admin'
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const body   = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('orders').update(body).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}
```

### `app/api/bookings/[id]/route.ts`

```typescript
// app/api/bookings/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  return session && (session.user as any)?.role === 'admin'
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const body   = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('bookings').update(body).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}
```

### `app/api/slots/[id]/route.ts`

```typescript
// app/api/slots/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  return session && (session.user as any)?.role === 'admin'
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const body   = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('slots').update(body).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function DELETE(_: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from('slots').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}
```

### `app/api/gallery/route.ts`

```typescript
// app/api/gallery/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('gallery_images').select('*').order('display_order', { ascending: true })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const body = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('gallery_images').insert(body).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
```

### `app/api/gallery/[id]/route.ts`

```typescript
// app/api/gallery/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import cloudinary from '@/lib/cloudinary'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  return session && (session.user as any)?.role === 'admin'
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const body   = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('gallery_images').update(body).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function DELETE(_: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const supabase = createServerSupabaseClient()
  const { data: img } = await supabase.from('gallery_images').select('cloudinary_public_id').eq('id', id).single()
  if (img?.cloudinary_public_id) {
    await cloudinary.uploader.destroy(img.cloudinary_public_id)
  }
  const { error } = await supabase.from('gallery_images').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}
```

### `app/api/specialists/route.ts`

```typescript
// app/api/specialists/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('specialists').select('*').order('display_order', { ascending: true })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const body = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('specialists').insert(body).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
```

### `app/api/specialists/[id]/route.ts`

```typescript
// app/api/specialists/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  return session && (session.user as any)?.role === 'admin'
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const body   = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('specialists').update(body).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function DELETE(_: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from('specialists').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}
```

### `app/api/testimonials/route.ts`

```typescript
// app/api/testimonials/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('testimonials').select('*').order('display_order', { ascending: true })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const body = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('testimonials').insert(body).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
```

### `app/api/testimonials/[id]/route.ts`

```typescript
// app/api/testimonials/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  return session && (session.user as any)?.role === 'admin'
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const body   = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('testimonials').update(body).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function DELETE(_: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from('testimonials').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}
```

### `app/api/products/route.ts`

```typescript
// app/api/products/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('products').select('*').order('created_at', { ascending: false })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const body = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('products').insert(body).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
```

### `app/api/products/[id]/route.ts`

```typescript
// app/api/products/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  return session && (session.user as any)?.role === 'admin'
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const body   = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('products').update(body).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function DELETE(_: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}
```

---

## TASK 7 — Build `app/admin/products/page.tsx`

Full product CRUD with image upload.

```typescript
// app/admin/products/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import ImageUploader from '@/components/admin/ImageUploader'
import ConfirmDialog from '@/components/admin/ConfirmDialog'
import StatusBadge   from '@/components/admin/StatusBadge'
import { generateSlug, formatPrice } from '@/lib/utils'

const CATEGORIES = ['press-on', 'kit', 'custom', 'service']

const emptyForm = { name: '', slug: '', category: 'press-on', base_price: 0, description: '', images: [] as string[], is_available: true, is_featured: false }

export default function AdminProductsPage() {
  const [products, setProducts]   = useState<any[]>([])
  const [loading,  setLoading]    = useState(true)
  const [showForm, setShowForm]   = useState(false)
  const [editing,  setEditing]    = useState<any | null>(null)
  const [form,     setForm]       = useState(emptyForm)
  const [saving,   setSaving]     = useState(false)
  const [deleting, setDeleting]   = useState<string | null>(null)
  const [error,    setError]      = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/products')
    const data = await res.json()
    setProducts(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    setShowForm(true)
  }

  function openEdit(p: any) {
    setEditing(p)
    setForm({ name: p.name, slug: p.slug, category: p.category, base_price: p.base_price, description: p.description ?? '', images: p.images ?? [], is_available: p.is_available, is_featured: p.is_featured })
    setError('')
    setShowForm(true)
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('Name is required.'); return }
    setSaving(true)
    setError('')
    try {
      const slug    = form.slug || generateSlug(form.name)
      const payload = { ...form, slug }
      const method  = editing ? 'PATCH' : 'POST'
      const url     = editing ? `/api/products/${editing.id}` : '/api/products'
      const res     = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Save failed.'); return }
      setShowForm(false)
      await load()
    } catch { setError('Something went wrong.') }
    finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    setDeleting(id)
    await fetch(`/api/products/${id}`, { method: 'DELETE' })
    setDeleting(null)
    await load()
  }

  const inputClass = "w-full px-3 py-2.5 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">Products</h1>
          <p className="font-body text-sm text-gray-500 mt-0.5">{products.length} product{products.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Image', 'Name', 'Category', 'Price', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center font-body text-sm text-gray-400">Loading…</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center font-body text-sm text-gray-400">No products yet. Add your first product.</td></tr>
              ) : products.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-4 py-3">
                    <div className="w-10 h-10 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                      {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg">💅</div>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-body text-sm font-medium text-brand-navy">{p.name}</p>
                    <p className="font-body text-xs text-gray-400">{p.slug}</p>
                  </td>
                  <td className="px-4 py-3 font-body text-sm text-gray-500 capitalize">{p.category}</td>
                  <td className="px-4 py-3 font-body text-sm text-brand-navy">{formatPrice(p.base_price)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.is_available ? 'confirmed' : 'cancelled'} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded-md text-gray-400 hover:text-brand-navy hover:bg-gray-100 transition-colors duration-150" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form drawer */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setShowForm(false)} />
          <div className="w-full max-w-lg bg-white h-full overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <h2 className="font-display text-lg font-medium text-brand-navy">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-md text-gray-400 hover:text-brand-navy"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: generateSlug(e.target.value) })} className={inputClass} placeholder="Classic Press-On Set" />
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Slug</label>
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputClass} placeholder="auto-generated" />
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
                  {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Base Price (₦) *</label>
                <input type="number" min={0} value={form.base_price} onChange={(e) => setForm({ ...form, base_price: Number(e.target.value) })} className={inputClass} />
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={`${inputClass} resize-none`} />
              </div>
              <ImageUploader
                label="Product Image"
                currentUrl={form.images[0]}
                onUpload={(url) => setForm({ ...form, images: url ? [url] : [] })}
                folder="lawluxe/products"
              />
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} className="rounded border-gray-300 text-brand-navy" />
                  <span className="font-body text-sm text-brand-navy">Available</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="rounded border-gray-300 text-brand-navy" />
                  <span className="font-body text-sm text-brand-navy">Featured on homepage</span>
                </label>
              </div>
              {error && <p className="font-body text-xs text-status-error" role="alert">{error}</p>}
              <button onClick={handleSave} disabled={saving} className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
```

---

## TASK 8 — Build `app/admin/orders/page.tsx`

```typescript
// app/admin/orders/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import StatusBadge from '@/components/admin/StatusBadge'
import { formatPrice } from '@/lib/utils'

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']

export default function AdminOrdersPage() {
  const [orders,  setOrders]  = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/orders')
    const data = await res.json()
    setOrders(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Orders</h1>
        <p className="font-body text-sm text-gray-500 mt-0.5">{orders.length} total order{orders.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Order', 'Customer', 'Phone', 'Items', 'Total', 'Status', 'Date'].map((h) => (
                  <th key={h} className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center font-body text-sm text-gray-400">Loading…</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center font-body text-sm text-gray-400">No orders yet.</td></tr>
              ) : orders.map((o) => (
                <tr key={o.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-4 py-3 font-body text-sm font-medium text-brand-navy whitespace-nowrap">{o.order_number}</td>
                  <td className="px-4 py-3 font-body text-sm text-brand-navy">{o.customer_name}</td>
                  <td className="px-4 py-3 font-body text-sm text-gray-500">{o.customer_phone}</td>
                  <td className="px-4 py-3 font-body text-sm text-gray-500">{Array.isArray(o.items) ? o.items.length : 0}</td>
                  <td className="px-4 py-3 font-body text-sm font-medium text-brand-navy whitespace-nowrap">{formatPrice(o.total_price)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => updateStatus(o.id, e.target.value)}
                      className="font-body text-xs rounded-md border border-gray-200 px-2 py-1 focus:outline-none focus:border-brand-gold bg-white"
                    >
                      {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-gray-400 whitespace-nowrap">
                    {new Date(o.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
```

---

## TASK 9 — Build `app/admin/schedule/page.tsx`

```typescript
// app/admin/schedule/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'

export default function AdminSchedulePage() {
  const [slots,    setSlots]    = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState({ date: '', start_time: '09:00', end_time: '10:00', service_type: '' })
  const [saving,   setSaving]   = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/slots')
    const data = await res.json()
    setSlots(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleAdd() {
    if (!form.date || !form.start_time || !form.end_time) return
    setSaving(true)
    await fetch('/api/slots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, is_available: true }),
    })
    setSaving(false)
    setShowForm(false)
    setForm({ date: '', start_time: '09:00', end_time: '10:00', service_type: '' })
    await load()
  }

  async function toggleAvailability(id: string, current: boolean) {
    await fetch(`/api/slots/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_available: !current }),
    })
    setSlots((prev) => prev.map((s) => s.id === id ? { ...s, is_available: !current } : s))
  }

  async function deleteSlot(id: string) {
    await fetch(`/api/slots/${id}`, { method: 'DELETE' })
    setSlots((prev) => prev.filter((s) => s.id !== id))
  }

  function formatSlotDate(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
  }

  function fmt(t: string) {
    const [h, m] = t.split(':').map(Number)
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
  }

  const inputClass = "w-full px-3 py-2.5 rounded-md bg-white border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">Schedule</h1>
          <p className="font-body text-sm text-gray-500 mt-0.5">Manage available appointment slots</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150">
          <Plus className="w-4 h-4" /> Add Slot
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <h2 className="font-display text-base font-medium text-brand-navy mb-4">New Slot</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Date *</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} min={new Date().toISOString().split('T')[0]} />
            </div>
            <div>
              <label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Start Time *</label>
              <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block font-body text-xs font-medium text-gray-500 mb-1.5">End Time *</label>
              <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Service (optional)</label>
              <select value={form.service_type} onChange={(e) => setForm({ ...form, service_type: e.target.value })} className={inputClass}>
                <option value="">Any service</option>
                <option value="manicure">Manicure</option>
                <option value="pedicure">Pedicure</option>
                <option value="wig_revamp">Wig Revamp</option>
                <option value="wigging">Wigging</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={handleAdd} disabled={saving} className="px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
              {saving ? 'Adding…' : 'Add Slot'}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-md border border-gray-200 text-gray-500 font-body text-sm hover:bg-gray-50 transition-colors duration-150">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Date', 'Time', 'Service', 'Available', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center font-body text-sm text-gray-400">Loading…</td></tr>
              ) : slots.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center font-body text-sm text-gray-400">No slots yet. Add your first slot above.</td></tr>
              ) : slots.map((s) => (
                <tr key={s.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-4 py-3 font-body text-sm text-brand-navy whitespace-nowrap">{formatSlotDate(s.date)}</td>
                  <td className="px-4 py-3 font-body text-sm text-gray-500 whitespace-nowrap">{fmt(s.start_time)} – {fmt(s.end_time)}</td>
                  <td className="px-4 py-3 font-body text-sm text-gray-500 capitalize">{s.service_type || '—'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleAvailability(s.id, s.is_available)} className={`flex items-center gap-1.5 font-body text-xs font-medium transition-colors duration-150 ${s.is_available ? 'text-green-600' : 'text-gray-400'}`}>
                      {s.is_available ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                      {s.is_available ? 'Available' : 'Blocked'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => deleteSlot(s.id)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150" aria-label="Delete slot"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
```

---

## TASK 10 — Build `app/admin/bookings/page.tsx`

```typescript
// app/admin/bookings/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import StatusBadge from '@/components/admin/StatusBadge'

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']

function formatDateTime(date: string, time: string) {
  const d = new Date(date + 'T00:00:00')
  const [h, m] = time.split(':').map(Number)
  return `${d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })} at ${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/bookings')
    const data = await res.json()
    setBookings(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status } : b))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Bookings</h1>
        <p className="font-body text-sm text-gray-500 mt-0.5">{bookings.length} booking{bookings.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Reference', 'Customer', 'Phone', 'Service', 'Date & Time', 'Status', 'Notes'].map((h) => (
                  <th key={h} className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center font-body text-sm text-gray-400">Loading…</td></tr>
              ) : bookings.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center font-body text-sm text-gray-400">No bookings yet.</td></tr>
              ) : bookings.map((b) => (
                <tr key={b.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-4 py-3 font-body text-sm font-medium text-brand-navy whitespace-nowrap">{b.booking_reference}</td>
                  <td className="px-4 py-3 font-body text-sm text-brand-navy">{b.customer_name}</td>
                  <td className="px-4 py-3 font-body text-sm text-gray-500">{b.customer_phone}</td>
                  <td className="px-4 py-3 font-body text-sm text-gray-500 capitalize">{b.service_type?.replace('_', ' ')}</td>
                  <td className="px-4 py-3 font-body text-xs text-gray-500 whitespace-nowrap">
                    {b.slots ? formatDateTime(b.slots.date, b.slots.start_time) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <select value={b.status} onChange={(e) => updateStatus(b.id, e.target.value)} className="font-body text-xs rounded-md border border-gray-200 px-2 py-1 focus:outline-none focus:border-brand-gold bg-white">
                      {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-gray-400 max-w-[160px] truncate">{b.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
```

---

## TASK 11 — Build `app/admin/gallery/page.tsx`

```typescript
// app/admin/gallery/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Trash2 } from 'lucide-react'
import ImageUploader from '@/components/admin/ImageUploader'
import ConfirmDialog from '@/components/admin/ConfirmDialog'

export default function AdminGalleryPage() {
  const [images,   setImages]   = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)
  const [newUrl,   setNewUrl]   = useState('')
  const [caption,  setCaption]  = useState('')
  const [saving,   setSaving]   = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/gallery')
    const data = await res.json()
    setImages(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleAdd() {
    if (!newUrl) return
    setSaving(true)
    await fetch('/api/gallery', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ cloudinary_url: newUrl, caption: caption || null, display_order: images.length }),
    })
    setNewUrl('')
    setCaption('')
    setSaving(false)
    await load()
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    await fetch(`/api/gallery/${deleteId}`, { method: 'DELETE' })
    setDeleting(false)
    setDeleteId(null)
    await load()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Gallery</h1>
        <p className="font-body text-sm text-gray-500 mt-0.5">{images.length} image{images.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Upload new */}
      <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
        <h2 className="font-display text-base font-medium text-brand-navy mb-4">Add Image</h2>
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          <ImageUploader
            label="Upload to Cloudinary"
            currentUrl={newUrl || null}
            onUpload={(url) => setNewUrl(url)}
            folder="lawluxe/gallery"
          />
          <div className="flex-1 space-y-3">
            <div>
              <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Caption (optional)</label>
              <input value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full px-3 py-2.5 rounded-md bg-white border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold" placeholder="Describe this nail design..." />
            </div>
            <button onClick={handleAdd} disabled={saving || !newUrl} className="px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
              {saving ? 'Adding…' : 'Add to Gallery'}
            </button>
          </div>
        </div>
      </div>

      {/* Gallery grid */}
      {loading ? (
        <div className="text-center py-12 font-body text-sm text-gray-400">Loading…</div>
      ) : images.length === 0 ? (
        <div className="text-center py-12 font-body text-sm text-gray-400">No gallery images yet. Upload your first image above.</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="relative group rounded-xl overflow-hidden bg-gray-100 aspect-square">
              <img src={img.cloudinary_url} alt={img.caption ?? 'Gallery image'} className="w-full h-full object-cover" />
              {img.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-brand-navy/70 py-1.5 px-2">
                  <p className="font-body text-xs text-brand-cream truncate">{img.caption}</p>
                </div>
              )}
              <button
                onClick={() => setDeleteId(img.id)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 hover:bg-red-600"
                aria-label="Delete image"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {deleteId && (
        <ConfirmDialog
          message="Are you sure you want to delete this image? This will also remove it from Cloudinary."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleting}
        />
      )}
    </div>
  )
}
```

---

## TASK 12 — Build `app/admin/specialists/page.tsx`

```typescript
// app/admin/specialists/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import ImageUploader from '@/components/admin/ImageUploader'
import ConfirmDialog from '@/components/admin/ConfirmDialog'

const emptyForm = { name: '', role: '', photo_url: '', display_order: 0 }

export default function AdminSpecialistsPage() {
  const [items,    setItems]    = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing,  setEditing]  = useState<any | null>(null)
  const [form,     setForm]     = useState(emptyForm)
  const [saving,   setSaving]   = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [error,    setError]    = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/specialists')
    const data = await res.json()
    setItems(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() { setEditing(null); setForm(emptyForm); setError(''); setShowForm(true) }
  function openEdit(item: any) { setEditing(item); setForm({ name: item.name, role: item.role, photo_url: item.photo_url ?? '', display_order: item.display_order ?? 0 }); setError(''); setShowForm(true) }

  async function handleSave() {
    if (!form.name.trim() || !form.role.trim()) { setError('Name and role are required.'); return }
    setSaving(true)
    setError('')
    const method = editing ? 'PATCH' : 'POST'
    const url    = editing ? `/api/specialists/${editing.id}` : '/api/specialists'
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Save failed.'); setSaving(false); return }
    setShowForm(false)
    setSaving(false)
    await load()
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    await fetch(`/api/specialists/${deleteId}`, { method: 'DELETE' })
    setDeleting(false)
    setDeleteId(null)
    await load()
  }

  const inputClass = "w-full px-3 py-2.5 rounded-md bg-white border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">Specialists</h1>
          <p className="font-body text-sm text-gray-500 mt-0.5">{items.length} specialist{items.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150">
          <Plus className="w-4 h-4" /> Add Specialist
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <p className="col-span-3 text-center py-8 font-body text-sm text-gray-400">Loading…</p>
        ) : items.length === 0 ? (
          <p className="col-span-3 text-center py-8 font-body text-sm text-gray-400">No specialists yet.</p>
        ) : items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="aspect-[3/2] overflow-hidden bg-gray-100">
              {item.photo_url ? <img src={item.photo_url} alt={item.name} className="w-full h-full object-cover object-top" /> : <div className="w-full h-full flex items-center justify-center text-3xl">👤</div>}
            </div>
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="font-display text-base font-medium text-brand-navy">{item.name}</p>
                <p className="font-body text-xs text-gray-400">{item.role}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(item)} className="p-1.5 rounded-md text-gray-400 hover:text-brand-navy hover:bg-gray-100 transition-colors duration-150"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setShowForm(false)} />
          <div className="w-full max-w-md bg-white h-full overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="font-display text-lg font-medium text-brand-navy">{editing ? 'Edit Specialist' : 'Add Specialist'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-md text-gray-400 hover:text-brand-navy"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Adaeze Okonkwo" /></div>
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Role *</label><input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass} placeholder="Senior Nail Artist" /></div>
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Display Order</label><input type="number" min={0} value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} className={inputClass} /></div>
              <ImageUploader label="Photo" currentUrl={form.photo_url || null} onUpload={(url) => setForm({ ...form, photo_url: url })} folder="lawluxe/specialists" />
              {error && <p className="font-body text-xs text-status-error">{error}</p>}
              <button onClick={handleSave} disabled={saving} className="w-full px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Specialist'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && <ConfirmDialog message="Delete this specialist?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={deleting} />}
    </div>
  )
}
```

---

## TASK 13 — Build `app/admin/testimonials/page.tsx`

```typescript
// app/admin/testimonials/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, Eye, EyeOff, X } from 'lucide-react'
import ConfirmDialog from '@/components/admin/ConfirmDialog'

const emptyForm = { customer_name: '', location: '', quote: '', avatar_url: '', is_visible: true, display_order: 0 }

export default function AdminTestimonialsPage() {
  const [items,    setItems]    = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing,  setEditing]  = useState<any | null>(null)
  const [form,     setForm]     = useState(emptyForm)
  const [saving,   setSaving]   = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [error,    setError]    = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/testimonials')
    const data = await res.json()
    setItems(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() { setEditing(null); setForm(emptyForm); setError(''); setShowForm(true) }
  function openEdit(item: any) { setEditing(item); setForm({ customer_name: item.customer_name, location: item.location ?? '', quote: item.quote, avatar_url: item.avatar_url ?? '', is_visible: item.is_visible, display_order: item.display_order }); setError(''); setShowForm(true) }

  async function handleSave() {
    if (!form.customer_name.trim() || !form.quote.trim()) { setError('Name and quote are required.'); return }
    setSaving(true)
    const method = editing ? 'PATCH' : 'POST'
    const url    = editing ? `/api/testimonials/${editing.id}` : '/api/testimonials'
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Save failed.'); setSaving(false); return }
    setShowForm(false)
    setSaving(false)
    await load()
  }

  async function toggleVisible(item: any) {
    await fetch(`/api/testimonials/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ is_visible: !item.is_visible }) })
    setItems((prev) => prev.map((t) => t.id === item.id ? { ...t, is_visible: !t.is_visible } : t))
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    await fetch(`/api/testimonials/${deleteId}`, { method: 'DELETE' })
    setDeleting(false)
    setDeleteId(null)
    await load()
  }

  const inputClass = "w-full px-3 py-2.5 rounded-md bg-white border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">Testimonials</h1>
          <p className="font-body text-sm text-gray-500 mt-0.5">{items.length} testimonial{items.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150">
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Customer', 'Location', 'Quote', 'Visible', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center font-body text-sm text-gray-400">Loading…</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center font-body text-sm text-gray-400">No testimonials yet.</td></tr>
              ) : items.map((item) => (
                <tr key={item.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-4 py-3 font-body text-sm font-medium text-brand-navy whitespace-nowrap">{item.customer_name}</td>
                  <td className="px-4 py-3 font-body text-sm text-gray-500">{item.location || '—'}</td>
                  <td className="px-4 py-3 font-body text-xs text-gray-500 max-w-[240px] truncate italic">"{item.quote}"</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleVisible(item)} className={`flex items-center gap-1.5 font-body text-xs font-medium transition-colors duration-150 ${item.is_visible ? 'text-green-600' : 'text-gray-400'}`}>
                      {item.is_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      {item.is_visible ? 'Visible' : 'Hidden'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded-md text-gray-400 hover:text-brand-navy hover:bg-gray-100 transition-colors duration-150"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setShowForm(false)} />
          <div className="w-full max-w-md bg-white h-full overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="font-display text-lg font-medium text-brand-navy">{editing ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Customer Name *</label><input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} className={inputClass} /></div>
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Location</label><input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} placeholder="Lagos, Nigeria" /></div>
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Quote *</label><textarea value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} rows={4} className={`${inputClass} resize-none`} /></div>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.is_visible} onChange={(e) => setForm({ ...form, is_visible: e.target.checked })} /><span className="font-body text-sm text-brand-navy">Visible on site</span></label>
              {error && <p className="font-body text-xs text-status-error">{error}</p>}
              <button onClick={handleSave} disabled={saving} className="w-full px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Testimonial'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && <ConfirmDialog message="Delete this testimonial?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={deleting} />}
    </div>
  )
}
```

---

## TASK 14 — Build `app/admin/services/page.tsx`

```typescript
// app/admin/services/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, Eye, EyeOff, X } from 'lucide-react'
import ImageUploader from '@/components/admin/ImageUploader'
import ConfirmDialog from '@/components/admin/ConfirmDialog'
import { formatPrice } from '@/lib/utils'

const emptyForm = { name: '', description: '', duration: '', starting_price: 0, image_url: '', is_visible: true, display_order: 0 }

export default function AdminServicesPage() {
  const [items,    setItems]    = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing,  setEditing]  = useState<any | null>(null)
  const [form,     setForm]     = useState(emptyForm)
  const [saving,   setSaving]   = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [error,    setError]    = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/services')
    const data = await res.json()
    setItems(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() { setEditing(null); setForm(emptyForm); setError(''); setShowForm(true) }
  function openEdit(item: any) { setEditing(item); setForm({ name: item.name, description: item.description, duration: item.duration ?? '', starting_price: item.starting_price ?? 0, image_url: item.image_url ?? '', is_visible: item.is_visible, display_order: item.display_order }); setError(''); setShowForm(true) }

  async function handleSave() {
    if (!form.name.trim() || !form.description.trim()) { setError('Name and description are required.'); return }
    setSaving(true)
    const method = editing ? 'PATCH' : 'POST'
    const url    = editing ? `/api/services/${editing.id}` : '/api/services'
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Save failed.'); setSaving(false); return }
    setShowForm(false)
    setSaving(false)
    await load()
  }

  async function toggleVisible(item: any) {
    await fetch(`/api/services/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ is_visible: !item.is_visible }) })
    setItems((prev) => prev.map((s) => s.id === item.id ? { ...s, is_visible: !s.is_visible } : s))
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    await fetch(`/api/services/${deleteId}`, { method: 'DELETE' })
    setDeleting(false)
    setDeleteId(null)
    await load()
  }

  const inputClass = "w-full px-3 py-2.5 rounded-md bg-white border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">Services</h1>
          <p className="font-body text-sm text-gray-500 mt-0.5">Shown on the /services page</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150">
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {loading ? (
          <p className="col-span-2 text-center py-8 font-body text-sm text-gray-400">Loading…</p>
        ) : items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex">
            <div className="w-24 flex-shrink-0 bg-gray-100">
              {item.image_url ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">💅</div>}
            </div>
            <div className="p-4 flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-base font-medium text-brand-navy">{item.name}</p>
                  <p className="font-body text-xs text-gray-400 mt-0.5">{item.duration} · {item.starting_price ? `From ${formatPrice(item.starting_price)}` : 'Price varies'}</p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button onClick={() => toggleVisible(item)} className={`p-1.5 rounded-md transition-colors duration-150 ${item.is_visible ? 'text-green-500 hover:bg-green-50' : 'text-gray-300 hover:bg-gray-50'}`}>{item.is_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}</button>
                  <button onClick={() => openEdit(item)} className="p-1.5 rounded-md text-gray-400 hover:text-brand-navy hover:bg-gray-100 transition-colors duration-150"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <p className="font-body text-xs text-gray-500 mt-1 line-clamp-2">{item.description}</p>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setShowForm(false)} />
          <div className="w-full max-w-md bg-white h-full overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="font-display text-lg font-medium text-brand-navy">{editing ? 'Edit Service' : 'Add Service'}</h2>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} /></div>
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Description *</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={`${inputClass} resize-none`} /></div>
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Duration</label><input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className={inputClass} placeholder="45–60 minutes" /></div>
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Starting Price (₦)</label><input type="number" min={0} value={form.starting_price} onChange={(e) => setForm({ ...form, starting_price: Number(e.target.value) })} className={inputClass} /></div>
              <ImageUploader label="Service Image" currentUrl={form.image_url || null} onUpload={(url) => setForm({ ...form, image_url: url })} folder="lawluxe/services" />
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.is_visible} onChange={(e) => setForm({ ...form, is_visible: e.target.checked })} /><span className="font-body text-sm text-brand-navy">Visible on site</span></label>
              {error && <p className="font-body text-xs text-status-error">{error}</p>}
              <button onClick={handleSave} disabled={saving} className="w-full px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Service'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && <ConfirmDialog message="Delete this service?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={deleting} />}
    </div>
  )
}
```

---

## TASK 15 — Build `app/admin/pricing/page.tsx`

Grouped by category. Inline editable rows.

```typescript
// app/admin/pricing/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Trash2, Check, X as XIcon } from 'lucide-react'
import { formatPrice } from '@/lib/utils'

const CATEGORIES = ['Manicure', 'Pedicure', 'Wig Revamp', 'Wigging']

export default function AdminPricingPage() {
  const [prices,  setPrices]  = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const [editVal, setEditVal] = useState<any>({})
  const [adding,  setAdding]  = useState<string | null>(null)
  const [newRow,  setNewRow]  = useState({ name: '', price: 0, duration: '' })
  const [saving,  setSaving]  = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/pricing')
    const data = await res.json()
    setPrices(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function startEdit(item: any) {
    setEditing(item.id)
    setEditVal({ name: item.name, price: item.price, duration: item.duration ?? '' })
  }

  async function saveEdit(id: string) {
    setSaving(true)
    await fetch(`/api/pricing/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editVal) })
    setSaving(false)
    setEditing(null)
    await load()
  }

  async function deletePrice(id: string) {
    await fetch(`/api/pricing/${id}`, { method: 'DELETE' })
    setPrices((prev) => prev.filter((p) => p.id !== id))
  }

  async function addRow(category: string) {
    if (!newRow.name.trim() || !newRow.price) return
    setSaving(true)
    await fetch('/api/pricing', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ ...newRow, category, display_order: prices.filter((p) => p.category === category).length }),
    })
    setSaving(false)
    setAdding(null)
    setNewRow({ name: '', price: 0, duration: '' })
    await load()
  }

  const inputClass = "px-2 py-1.5 rounded border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold bg-white"

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Pricing</h1>
        <p className="font-body text-sm text-gray-500 mt-0.5">Changes appear immediately on the /pricing page</p>
      </div>

      {loading ? (
        <p className="text-center py-8 font-body text-sm text-gray-400">Loading…</p>
      ) : CATEGORIES.map((cat) => {
        const rows = prices.filter((p) => p.category === cat)
        return (
          <div key={cat} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-brand-cream">
              <h2 className="font-display text-lg font-medium text-brand-navy">{cat}</h2>
              <button onClick={() => { setAdding(cat); setNewRow({ name: '', price: 0, duration: '' }) }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-brand-navy text-brand-cream font-body text-xs font-medium hover:bg-brand-navy-light transition-colors duration-150">
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Service Name', 'Duration', 'Price', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-body text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && adding !== cat && (
                  <tr><td colSpan={4} className="px-4 py-5 text-center font-body text-xs text-gray-400">No prices yet. Click "Add Row" to start.</td></tr>
                )}
                {rows.map((item) => (
                  <tr key={item.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-4 py-3">
                      {editing === item.id
                        ? <input value={editVal.name} onChange={(e) => setEditVal({ ...editVal, name: e.target.value })} className={`${inputClass} w-full`} />
                        : <span className="font-body text-sm text-brand-navy">{item.name}</span>}
                    </td>
                    <td className="px-4 py-3">
                      {editing === item.id
                        ? <input value={editVal.duration} onChange={(e) => setEditVal({ ...editVal, duration: e.target.value })} className={`${inputClass} w-28`} placeholder="45 mins" />
                        : <span className="font-body text-xs text-gray-400">{item.duration || '—'}</span>}
                    </td>
                    <td className="px-4 py-3">
                      {editing === item.id
                        ? <input type="number" min={0} value={editVal.price} onChange={(e) => setEditVal({ ...editVal, price: Number(e.target.value) })} className={`${inputClass} w-28`} />
                        : <span className="font-display text-sm font-medium text-brand-navy">{formatPrice(item.price)}</span>}
                    </td>
                    <td className="px-4 py-3">
                      {editing === item.id ? (
                        <div className="flex gap-2">
                          <button onClick={() => saveEdit(item.id)} disabled={saving} className="p-1.5 rounded-md bg-green-500 text-white hover:bg-green-600 transition-colors duration-150"><Check className="w-3.5 h-3.5" /></button>
                          <button onClick={() => setEditing(null)} className="p-1.5 rounded-md text-gray-400 hover:bg-gray-100 transition-colors duration-150"><XIcon className="w-3.5 h-3.5" /></button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={() => startEdit(item)} className="p-1.5 rounded-md text-gray-400 hover:text-brand-navy hover:bg-gray-100 transition-colors duration-150">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button onClick={() => deletePrice(item.id)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {adding === cat && (
                  <tr className="border-b border-gray-50 bg-brand-cream/40">
                    <td className="px-4 py-3"><input value={newRow.name} onChange={(e) => setNewRow({ ...newRow, name: e.target.value })} className={`${inputClass} w-full`} placeholder="Service name" autoFocus /></td>
                    <td className="px-4 py-3"><input value={newRow.duration} onChange={(e) => setNewRow({ ...newRow, duration: e.target.value })} className={`${inputClass} w-28`} placeholder="45 mins" /></td>
                    <td className="px-4 py-3"><input type="number" min={0} value={newRow.price} onChange={(e) => setNewRow({ ...newRow, price: Number(e.target.value) })} className={`${inputClass} w-28`} placeholder="0" /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => addRow(cat)} disabled={saving} className="p-1.5 rounded-md bg-green-500 text-white hover:bg-green-600"><Check className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setAdding(null)} className="p-1.5 rounded-md text-gray-400 hover:bg-gray-100"><XIcon className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )
      })}
    </div>
  )
}
```

---

## TASK 16 — Build `app/admin/faqs/page.tsx`

```typescript
// app/admin/faqs/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, Eye, EyeOff, X } from 'lucide-react'
import ConfirmDialog from '@/components/admin/ConfirmDialog'

const CATEGORIES = ['general', 'booking', 'products', 'pricing']
const emptyForm  = { question: '', answer: '', category: 'general', is_visible: true, display_order: 0 }

export default function AdminFaqsPage() {
  const [items,    setItems]    = useState<any[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing,  setEditing]  = useState<any | null>(null)
  const [form,     setForm]     = useState(emptyForm)
  const [saving,   setSaving]   = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [error,    setError]    = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/faqs')
    const data = await res.json()
    setItems(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() { setEditing(null); setForm(emptyForm); setError(''); setShowForm(true) }
  function openEdit(item: any) { setEditing(item); setForm({ question: item.question, answer: item.answer, category: item.category, is_visible: item.is_visible, display_order: item.display_order }); setError(''); setShowForm(true) }

  async function handleSave() {
    if (!form.question.trim() || !form.answer.trim()) { setError('Question and answer are required.'); return }
    setSaving(true)
    const method = editing ? 'PATCH' : 'POST'
    const url    = editing ? `/api/faqs/${editing.id}` : '/api/faqs'
    const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Save failed.'); setSaving(false); return }
    setShowForm(false)
    setSaving(false)
    await load()
  }

  async function toggleVisible(item: any) {
    await fetch(`/api/faqs/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ is_visible: !item.is_visible }) })
    setItems((prev) => prev.map((f) => f.id === item.id ? { ...f, is_visible: !f.is_visible } : f))
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    await fetch(`/api/faqs/${deleteId}`, { method: 'DELETE' })
    setDeleting(false)
    setDeleteId(null)
    await load()
  }

  const inputClass = "w-full px-3 py-2.5 rounded-md bg-white border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">FAQs</h1>
          <p className="font-body text-sm text-gray-500 mt-0.5">{items.length} question{items.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150">
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Question', 'Category', 'Visible', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center font-body text-sm text-gray-400">Loading…</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center font-body text-sm text-gray-400">No FAQs yet.</td></tr>
              ) : items.map((item) => (
                <tr key={item.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-4 py-3 font-body text-sm text-brand-navy max-w-sm">
                    <p className="font-medium truncate">{item.question}</p>
                    <p className="text-gray-400 text-xs mt-0.5 truncate">{item.answer}</p>
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-gray-500 capitalize">{item.category}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleVisible(item)} className={`flex items-center gap-1.5 font-body text-xs font-medium transition-colors duration-150 ${item.is_visible ? 'text-green-600' : 'text-gray-400'}`}>
                      {item.is_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      {item.is_visible ? 'Visible' : 'Hidden'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded-md text-gray-400 hover:text-brand-navy hover:bg-gray-100 transition-colors duration-150"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setShowForm(false)} />
          <div className="w-full max-w-md bg-white h-full overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h2 className="font-display text-lg font-medium text-brand-navy">{editing ? 'Edit FAQ' : 'Add FAQ'}</h2>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Question *</label><input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className={inputClass} /></div>
              <div><label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Answer *</label><textarea value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} rows={4} className={`${inputClass} resize-none`} /></div>
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
                  {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.is_visible} onChange={(e) => setForm({ ...form, is_visible: e.target.checked })} /><span className="font-body text-sm text-brand-navy">Visible on site</span></label>
              {error && <p className="font-body text-xs text-status-error">{error}</p>}
              <button onClick={handleSave} disabled={saving} className="w-full px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add FAQ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && <ConfirmDialog message="Delete this FAQ?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={deleting} />}
    </div>
  )
}
```

---

## TASK 17 — Build `app/admin/location/page.tsx`

Single form for the one `location_settings` row. Includes map preview and opening hours editor.

```typescript
// app/admin/location/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Save } from 'lucide-react'

const DEFAULT_HOURS = [
  { day: 'Monday',    hours: '9:00am – 6:00pm' },
  { day: 'Tuesday',   hours: '9:00am – 6:00pm' },
  { day: 'Wednesday', hours: '9:00am – 6:00pm' },
  { day: 'Thursday',  hours: '9:00am – 6:00pm' },
  { day: 'Friday',    hours: '9:00am – 7:00pm' },
  { day: 'Saturday',  hours: '10:00am – 5:00pm' },
  { day: 'Sunday',    hours: 'Closed' },
]

export default function AdminLocationPage() {
  const [form,    setForm]    = useState<any>({
    business_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '',
    phone: '', email: '', google_maps_embed_url: '', opening_hours: DEFAULT_HOURS,
  })
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [saved,   setSaved]   = useState(false)
  const [error,   setError]   = useState('')

  useEffect(() => {
    fetch('/api/location').then((r) => r.json()).then((data) => {
      if (data && !data.error) {
        setForm({
          ...data,
          opening_hours: Array.isArray(data.opening_hours) && data.opening_hours.length > 0
            ? data.opening_hours
            : DEFAULT_HOURS,
        })
      }
      setLoading(false)
    })
  }, [])

  function updateHours(idx: number, field: 'day' | 'hours', value: string) {
    setForm((prev: any) => ({
      ...prev,
      opening_hours: prev.opening_hours.map((h: any, i: number) => i === idx ? { ...h, [field]: value } : h),
    }))
  }

  function addHoursRow() {
    setForm((prev: any) => ({ ...prev, opening_hours: [...prev.opening_hours, { day: '', hours: '' }] }))
  }

  function removeHoursRow(idx: number) {
    setForm((prev: any) => ({ ...prev, opening_hours: prev.opening_hours.filter((_: any, i: number) => i !== idx) }))
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    setSaved(false)
    const res = await fetch('/api/location', {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(form),
    })
    if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Save failed.') }
    else { setSaved(true); setTimeout(() => setSaved(false), 3000) }
    setSaving(false)
  }

  const inputClass = "w-full px-3 py-2.5 rounded-md bg-white border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold"

  if (loading) return <div className="text-center py-12 font-body text-sm text-gray-400">Loading…</div>

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">Location &amp; Hours</h1>
          <p className="font-body text-sm text-gray-500 mt-0.5">Shown on the /location page</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
          <Save className="w-4 h-4" />
          {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save Changes'}
        </button>
      </div>

      {error && <p className="font-body text-sm text-status-error" role="alert">{error}</p>}

      {/* Business info */}
      <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm space-y-4">
        <h2 className="font-display text-base font-medium text-brand-navy">Business Info</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Business Name</label><input value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })} className={inputClass} /></div>
          <div><label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} /></div>
          <div><label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Email</label><input type="email" value={form.email ?? ''} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} /></div>
        </div>
      </div>

      {/* Address */}
      <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm space-y-4">
        <h2 className="font-display text-base font-medium text-brand-navy">Address</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2"><label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Address Line 1</label><input value={form.address_line1} onChange={(e) => setForm({ ...form, address_line1: e.target.value })} className={inputClass} /></div>
          <div className="sm:col-span-2"><label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Address Line 2 (optional)</label><input value={form.address_line2 ?? ''} onChange={(e) => setForm({ ...form, address_line2: e.target.value })} className={inputClass} /></div>
          <div><label className="block font-body text-xs font-medium text-gray-500 mb-1.5">City</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputClass} /></div>
          <div><label className="block font-body text-xs font-medium text-gray-500 mb-1.5">State</label><input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={inputClass} /></div>
          <div><label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Country</label><input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={inputClass} /></div>
        </div>
      </div>

      {/* Google Maps */}
      <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm space-y-4">
        <h2 className="font-display text-base font-medium text-brand-navy">Google Maps Embed</h2>
        <p className="font-body text-xs text-gray-400">
          Go to Google Maps → your location → Share → Embed a map → Copy the src URL from the iframe code. Paste it here.
        </p>
        <div>
          <label className="block font-body text-xs font-medium text-gray-500 mb-1.5">Embed URL (the src= value from the iframe)</label>
          <input value={form.google_maps_embed_url ?? ''} onChange={(e) => setForm({ ...form, google_maps_embed_url: e.target.value })} className={inputClass} placeholder="https://www.google.com/maps/embed?pb=..." />
        </div>
        {form.google_maps_embed_url && (
          <div className="rounded-xl overflow-hidden border border-gray-200 aspect-[4/2]">
            <iframe src={form.google_maps_embed_url} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" title="Map preview" />
          </div>
        )}
      </div>

      {/* Opening hours */}
      <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-medium text-brand-navy">Opening Hours</h2>
          <button onClick={addHoursRow} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-gray-200 text-gray-500 font-body text-xs hover:bg-gray-50 transition-colors duration-150">
            <Plus className="w-3.5 h-3.5" /> Add Row
          </button>
        </div>
        <div className="space-y-2">
          {form.opening_hours.map((row: any, idx: number) => (
            <div key={idx} className="flex gap-3 items-center">
              <input value={row.day} onChange={(e) => updateHours(idx, 'day', e.target.value)} className="w-32 px-3 py-2 rounded-md border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold" placeholder="Monday" />
              <input value={row.hours} onChange={(e) => updateHours(idx, 'hours', e.target.value)} className="flex-1 px-3 py-2 rounded-md border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold" placeholder="9:00am – 6:00pm or Closed" />
              <button onClick={() => removeHoursRow(idx)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
```

---

## TASK 18 — TypeScript check and build

```bash
pnpm tsc --noEmit
```

Common errors to fix:
- `any` types in admin pages — add explicit `as any` casts where needed or type narrowly
- Missing `'use client'` on any admin page that uses `useState`
- `ConfirmDialog` and `ImageUploader` import paths
- `createServerSupabaseClient` import in API routes
- Unused imports from removed stub pages

Once TypeScript passes:

```bash
pnpm run build
```

Fix any remaining errors. Then commit:

```bash
git add .
git commit -m "feat: Phase 4 — full admin dashboard with CRUD for all 12 content types"
git push origin main
```

---

## PHASE 4 VERIFICATION CHECKLIST

### Admin Shell
- [ ] `/admin` shows the sidebar with all 12 nav items
- [ ] Active nav item has gold background
- [ ] "Sign Out" button works — logs out and redirects to `/admin/login`
- [ ] Dashboard shows 4 stat cards (orders, bookings, products, customers)
- [ ] Dashboard shows recent orders table

### Products
- [ ] `/admin/products` — table shows all products
- [ ] "Add Product" opens side drawer
- [ ] Filling form + uploading image saves to DB
- [ ] Edit pencil opens drawer pre-filled
- [ ] Delete removes from table
- [ ] Featured checkbox checked → product appears in homepage featured section

### Orders
- [ ] `/admin/orders` — all WhatsApp orders listed
- [ ] Status dropdown updates order status

### Schedule
- [ ] `/admin/schedule` — existing slots listed
- [ ] "Add Slot" form with date/time fields
- [ ] Toggle availability works (green/grey toggle)
- [ ] Delete removes slot

### Bookings
- [ ] `/admin/bookings` — all bookings listed with reference, service, date/time
- [ ] Status dropdown updates booking status

### Gallery
- [ ] `/admin/gallery` — existing images shown in grid
- [ ] Upload button opens file picker
- [ ] Uploaded image appears in grid
- [ ] Hover shows delete button
- [ ] Delete removes from grid and Cloudinary

### Specialists
- [ ] `/admin/specialists` — card grid of specialists
- [ ] Add/edit/delete working
- [ ] Photo upload via Cloudinary

### Testimonials
- [ ] `/admin/testimonials` — table of testimonials
- [ ] Visibility toggle shows Eye/EyeOff icon
- [ ] Add/edit/delete working

### Services
- [ ] `/admin/services` — card list of services
- [ ] Add/edit/delete working
- [ ] Image upload working
- [ ] Changes appear immediately on `/services` page

### Pricing
- [ ] `/admin/pricing` — grouped by 4 categories
- [ ] Click row name/price to edit inline
- [ ] ✓ saves, ✗ cancels
- [ ] "Add Row" button adds new price row
- [ ] Changes appear immediately on `/pricing` page

### FAQs
- [ ] `/admin/faqs` — table of questions
- [ ] Visibility toggle working
- [ ] Add/edit/delete working
- [ ] Changes appear immediately on `/faq` page

### Location
- [ ] `/admin/location` — form loads with current data
- [ ] Map preview renders when URL is filled
- [ ] Opening hours rows editable, add/remove row
- [ ] Save button saves + shows "✓ Saved" confirmation
- [ ] Changes appear immediately on `/location` page

### Build
- [ ] `pnpm tsc --noEmit` — zero errors
- [ ] `pnpm run build` — zero errors
- [ ] Committed and pushed
- [ ] Vercel deploys successfully

---

## PHASE 4 COMPLETE

When every checklist item is ticked, reply with:

> **Phase 4 complete.**
> - Admin sidebar: 12 nav items, active state, sign out ✓
> - Dashboard: stats + recent orders ✓
> - Products, Orders, Schedule, Bookings: full CRUD ✓
> - Gallery: Cloudinary upload + delete ✓
> - Specialists, Testimonials, Services: full CRUD ✓
> - Pricing: inline editable rows per category ✓
> - FAQs: full CRUD + visibility toggle ✓
> - Location: single form + map preview + opening hours editor ✓
> - Build: zero errors, deployed to Vercel ✓
>
> Ready to begin Phase 5 — Polish, SEO & Launch.