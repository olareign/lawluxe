# Lawluxe Nails — Phase 3 Agent Prompt
# Customer Auth + Booking + Gallery + About
**Matches docs v4.0**

---

## YOUR ROLE

You are continuing the Lawluxe Nails build. Phases 1, 2, 2B, and 2C are complete.

What exists right now:
- Homepage with 9 sections, real fallback images, correct design
- Shop, product detail, cart, WhatsApp order flow
- `/services`, `/reviews`, `/faq`, `/location`, `/pricing` pages
- Expanded navbar: Shop · Services · Pricing · Gallery · More▾ (Reviews/FAQ/Location/About) · Cart · Book Now
- 4-column footer
- Admin login + basic admin shell
- All Supabase tables created and seeded

Phase 3 builds:
1. Customer register + login pages
2. Fully working booking page (login required)
3. Gallery page with masonry grid + lightbox
4. About page — full implementation

Execute every task completely and in order. Do not skip, summarise, or ask for confirmation. Only stop when a task explicitly requires external input.

---

## READ BEFORE WRITING ANY CODE

Read these three files completely before Task 1:

1. `doc/PRD.md` — §5 auth rules, §7 all page specs, §10 DB schema
2. `doc/IMPLEMENTATION_PLAN.md` — Phase 3 task list, middleware, NextAuth config
3. `doc/UI_DESIGN_SYSTEM.md` — §7.5 navbar, §7.10 booking step indicator, §7.11 service radio card, §7.9 slot picker, §8.6 booking layout, §8.11 auth layout

---

## ABSOLUTE RULES

1. **`'use client'` is the first line** of every component using hooks — no exceptions
2. **`params` and `searchParams` are Promises in Next.js 15** — always `await` them in page components
3. **`useSearchParams()` requires `<Suspense>`** — wrap the component that calls it, not just the hook
4. **Never `@apply` in CSS** — all Tailwind in JSX `className` props only
5. **Never `next/image` with local paths** — use `<img>` for Cloudinary/Unsplash URLs, `<div>` placeholder for missing
6. **Do not touch** `app/(public)/page.tsx`, any `components/home/`, `components/shop/`, `components/cart/`, or any Phase 2/2B/2C files
7. **`pnpm tsc --noEmit` after every task** — fix every error before proceeding
8. **Booking page is a server component** — it checks session server-side and passes data as props to client components

---

## PHASE 3 GOAL

When complete:
- `/register` — form creates customer account, auto-logs in, redirects to `/booking`
- `/login` — reads `?next=` param, redirects correctly after login
- `/booking` without session → `/login?next=/booking` → login → back to `/booking`
- `/booking` with session → 3-step form: service + slot + details → confirmation screen with LLX-XXXXX
- `/gallery` — masonry grid with hover overlay + lightbox
- `/about` — full page: brand story + services + specialists + values + CTA
- `pnpm run build` passes with zero errors

---

## TASK 1 — Verify Phase 2C is intact

```bash
pnpm dev 2>&1 | grep -v "MallocStackLogging"
```

Confirm:
- `localhost:3000` — homepage loads, cream background, all sections visible
- `localhost:3000/services` — services page loads
- `localhost:3000/faq` — FAQ accordion loads
- `localhost:3000/pricing` — pricing page loads
- `localhost:3000/admin` — redirects to `/admin/login`
- Navbar shows: Shop · Services · Pricing · Gallery · More ▾ · Cart · Book Now
- No terminal errors

Fix anything broken before continuing.

---

## TASK 2 — Build `app/(auth)/layout.tsx`

Minimal layout. No Navbar, no Footer. Cream background, vertically and horizontally centred.

```typescript
// app/(auth)/layout.tsx
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-12">
      {children}
    </main>
  )
}
```

---

## TASK 3 — Build `app/api/register/route.ts`

```typescript
// app/api/register/route.ts
import bcrypt from 'bcryptjs'
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json()

    if (!name?.trim() || !email?.trim() || !password) {
      return Response.json({ error: 'Name, email, and password are required.' }, { status: 400 })
    }

    if (password.length < 8) {
      return Response.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Check for duplicate email
    const { data: existing } = await supabase
      .from('customers')
      .select('id')
      .eq('email', email.toLowerCase().trim())
      .single()

    if (existing) {
      return Response.json({ error: 'An account with this email already exists.' }, { status: 409 })
    }

    const password_hash = await bcrypt.hash(password, 12)

    const { error } = await supabase.from('customers').insert({
      name:          name.trim(),
      email:         email.toLowerCase().trim(),
      password_hash,
    })

    if (error) throw error

    return Response.json({ ok: true }, { status: 201 })
  } catch (err) {
    console.error('POST /api/register:', err)
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
```

---

## TASK 4 — Build `app/(auth)/register/page.tsx`

Styled to match design system §8.11 (auth card layout). After successful registration, auto-signs in as customer and redirects to `/booking`.

```typescript
// app/(auth)/register/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'

export default function RegisterPage() {
  const router = useRouter()

  const [name,            setName]            = useState('')
  const [email,           setEmail]           = useState('')
  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error,           setError]           = useState('')
  const [loading,         setLoading]         = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)
    try {
      const res  = await fetch('/api/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name, email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Registration failed.')
        return
      }

      // Auto sign-in after successful registration
      const result = await signIn('customer', { email, password, redirect: false })

      if (result?.error) {
        router.push('/login?registered=1')
      } else {
        router.push('/booking')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"
  const labelClass = "block font-body text-sm font-medium text-brand-navy mb-1.5"

  return (
    <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
      <div className="text-center mb-8">
        <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
          Lawluxe Nails
        </Link>
        <p className="font-body text-sm text-gray-400 mt-1">Create your account to book appointments</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelClass}>
            Full Name <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
            required aria-required="true" placeholder="Amara Johnson" className={inputClass} />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email Address <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            required aria-required="true" placeholder="you@example.com" className={inputClass} />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Password <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            required aria-required="true" placeholder="Min. 8 characters" className={inputClass} />
        </div>

        <div>
          <label htmlFor="confirm" className={labelClass}>
            Confirm Password <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input id="confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
            required aria-required="true" placeholder="Repeat your password" className={inputClass} />
        </div>

        {error && (
          <p className="font-body text-xs text-status-error" role="alert">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
        >
          {loading ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="font-body text-sm text-gray-400 text-center mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-brand-navy font-medium hover:text-brand-gold transition-colors duration-150">
          Sign in
        </Link>
      </p>
    </div>
  )
}
```

---

## TASK 5 — Build `app/(auth)/login/page.tsx`

Uses `useSearchParams` — must be wrapped in `<Suspense>` at the page level. Reads `?next=` for post-login redirect. Shows contextual subtitle when redirected from booking.

```typescript
// app/(auth)/login/page.tsx
'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'

function LoginForm() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const next         = searchParams.get('next') ?? '/'
  const registered   = searchParams.get('registered') === '1'

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('customer', { email, password, redirect: false })
    setLoading(false)

    if (result?.error) {
      setError('Invalid email or password. Please try again.')
    } else {
      router.push(next)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"

  return (
    <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
      <div className="text-center mb-8">
        <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
          Lawluxe Nails
        </Link>
        <p className="font-body text-sm text-gray-400 mt-1">
          {next === '/booking' ? 'Sign in to book your appointment' : 'Welcome back'}
        </p>
      </div>

      {registered && (
        <div className="mb-5 px-4 py-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="font-body text-sm text-green-700">Account created! Please sign in below.</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block font-body text-sm font-medium text-brand-navy mb-1.5">
            Email Address
          </label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            required aria-required="true" placeholder="you@example.com" className={inputClass} />
        </div>

        <div>
          <label htmlFor="password" className="block font-body text-sm font-medium text-brand-navy mb-1.5">
            Password
          </label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            required aria-required="true" placeholder="••••••••" className={inputClass} />
        </div>

        {error && (
          <p className="font-body text-xs text-status-error" role="alert">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p className="font-body text-sm text-gray-400 text-center mt-6">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="text-brand-navy font-medium hover:text-brand-gold transition-colors duration-150">
          Create one free
        </Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
```

---

## TASK 6 — Manual auth verification

Run `pnpm dev` and test:

1. Go to `localhost:3000/register` — form renders with 4 fields
2. Register: `test@lawluxe.com` / `password123` → should redirect to `/booking` (which currently shows the stub page)
3. Go to `localhost:3000/login` — form renders
4. Log in with the test credentials → should redirect to `/`
5. Log in with wrong password → should show error message
6. Go to `localhost:3000/booking` while logged OUT → should redirect to `/login?next=/booking`
7. After login → should redirect back to `/booking`

Fix any issues before Task 7.

---

## TASK 7 — Build `app/api/slots/route.ts`

```typescript
// app/api/slots/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const supabase = createServerSupabaseClient()
  const today    = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('slots')
    .select('*')
    .eq('is_available', true)
    .gte('date', today)
    .order('date',       { ascending: true })
    .order('start_time', { ascending: true })

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const body = await request.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('slots').insert(body).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
```

---

## TASK 8 — Build `app/api/bookings/route.ts`

```typescript
// app/api/bookings/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return Response.json({ error: 'You must be logged in to book.' }, { status: 401 })
    }

    const payload = await request.json()
    const { service_type, slot_id, customer_name, customer_phone, notes } = payload

    if (!service_type || !slot_id || !customer_name || !customer_phone) {
      return Response.json({ error: 'Missing required fields.' }, { status: 400 })
    }

    const supabase    = createServerSupabaseClient()
    const customerId  = (session.user as any)?.id

    // Generate booking reference
    const { count } = await supabase
      .from('bookings')
      .select('id', { count: 'exact', head: true })

    const bookingReference = `LLX-${String((count ?? 0) + 1).padStart(5, '0')}`

    // Insert booking
    const { error: bookingError } = await supabase.from('bookings').insert({
      booking_reference: bookingReference,
      customer_id:       customerId,
      customer_name:     customer_name.trim(),
      customer_phone:    customer_phone.trim(),
      service_type,
      slot_id,
      notes:             notes?.trim() ?? null,
      status:            'pending',
    })

    if (bookingError) throw bookingError

    // Mark slot unavailable
    await supabase.from('slots').update({ is_available: false }).eq('id', slot_id)

    return Response.json({ bookingReference }, { status: 201 })
  } catch (err) {
    console.error('POST /api/bookings:', err)
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('bookings')
    .select('*, slots(date, start_time, end_time)')
    .order('created_at', { ascending: false })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}
```

---

## TASK 9 — Seed appointment slots

Run this SQL in **Supabase → SQL Editor** to create real slots for the next 14 days so the booking page has something to show immediately:

```sql
do $$
declare
  slot_date date;
  start_h   int;
begin
  for day_offset in 1..14 loop
    slot_date := current_date + day_offset;

    -- Skip Sundays
    if extract(dow from slot_date) = 0 then continue; end if;

    -- Morning: 9am, 10am, 11am
    foreach start_h in array array[9, 10, 11] loop
      insert into slots (date, start_time, end_time, is_available)
      values (slot_date, make_time(start_h, 0, 0), make_time(start_h + 1, 0, 0), true)
      on conflict do nothing;
    end loop;

    -- Afternoon: 1pm, 2pm, 3pm, 4pm
    foreach start_h in array array[13, 14, 15, 16] loop
      insert into slots (date, start_time, end_time, is_available)
      values (slot_date, make_time(start_h, 0, 0), make_time(start_h + 1, 0, 0), true)
      on conflict do nothing;
    end loop;

  end loop;
end $$;
```

Confirm the `slots` table has rows in Supabase Table Editor before continuing.

---

## TASK 10 — Build `components/booking/SlotPicker.tsx`

See design system §7.9 for exact className strings.

```typescript
// components/booking/SlotPicker.tsx
'use client'

import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import type { Slot } from '@/types'

interface Props {
  slots:          Slot[]
  selectedSlotId: string | null
  onSelect:       (slotId: string) => void
}

function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour   = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  return {
    day:  d.toLocaleDateString('en-NG', { weekday: 'short' }).toUpperCase(),
    date: d.getDate(),
    full: d.toLocaleDateString('en-NG', { weekday: 'long', month: 'long', day: 'numeric' }),
  }
}

export default function SlotPicker({ slots, selectedSlotId, onSelect }: Props) {
  const grouped = useMemo(() => {
    const map: Record<string, Slot[]> = {}
    slots.forEach((s) => {
      if (!map[s.date]) map[s.date] = []
      map[s.date].push(s)
    })
    return map
  }, [slots])

  const dates = Object.keys(grouped).sort()
  const [activeDate, setActiveDate] = useState<string>(dates[0] ?? '')

  if (dates.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="font-body text-sm text-gray-400">
          No available slots at the moment. Please check back soon or{' '}
          <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`} className="text-brand-navy underline" target="_blank" rel="noopener noreferrer">
            contact us on WhatsApp
          </a>.
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* Date tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none mb-6">
        {dates.map((dateStr) => {
          const { day, date } = formatDate(dateStr)
          const isActive      = activeDate === dateStr
          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => setActiveDate(dateStr)}
              className={cn(
                'flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-xl border cursor-pointer transition-all duration-150 min-w-[64px]',
                isActive
                  ? 'border-brand-gold bg-brand-navy text-brand-cream'
                  : 'border-gray-200 hover:border-brand-gold text-brand-navy',
              )}
            >
              <span className="font-body text-xs uppercase tracking-widest text-current">{day}</span>
              <span className="font-display text-xl font-medium text-current mt-0.5">{date}</span>
            </button>
          )
        })}
      </div>

      {/* Time slots */}
      {activeDate && grouped[activeDate] && (
        <div>
          <p className="font-body text-xs text-gray-400 mb-3">
            Available times for {formatDate(activeDate).full}
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {grouped[activeDate].map((slot) => (
              <button
                key={slot.id}
                type="button"
                onClick={() => onSelect(slot.id)}
                className={cn(
                  'px-3 py-2.5 rounded-md border text-center font-body text-sm transition-all duration-150',
                  selectedSlotId === slot.id
                    ? 'border-brand-gold bg-brand-gold/10 text-brand-navy font-medium'
                    : 'border-gray-200 text-gray-500 hover:border-brand-gold hover:text-brand-navy cursor-pointer',
                )}
              >
                {formatTime(slot.start_time)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

---

## TASK 11 — Build `components/booking/BookingForm.tsx`

See design system §8.6 for page layout, §7.10 for step indicators, §7.11 for service radio cards.

```typescript
// components/booking/BookingForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import SlotPicker from './SlotPicker'
import { cn } from '@/lib/utils'
import type { Slot } from '@/types'

const SERVICES = [
  { value: 'manicure',   label: 'Manicure'    },
  { value: 'pedicure',   label: 'Pedicure'    },
  { value: 'wig_revamp', label: 'Wig Revamp'  },
  { value: 'wigging',    label: 'Wigging'     },
]

interface Props {
  slots:         Slot[]
  customerName:  string
  customerEmail: string
}

function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`
}

function formatDateLong(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-NG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

export default function BookingForm({ slots, customerName }: Props) {
  const router = useRouter()

  const [service, setService] = useState('')
  const [slotId,  setSlotId]  = useState<string | null>(null)
  const [name,    setName]    = useState(customerName)
  const [phone,   setPhone]   = useState('')
  const [notes,   setNotes]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState('')

  const selectedSlot = slots.find((s) => s.id === slotId)

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault()
    setError('')

    if (!service)      { setError('Please select a service.');       return }
    if (!slotId)       { setError('Please select a time slot.');      return }
    if (!name.trim())  { setError('Please enter your name.');         return }
    if (!phone.trim()) { setError('Please enter your phone number.'); return }

    setLoading(true)
    try {
      const res  = await fetch('/api/bookings', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          service_type:   service,
          slot_id:        slotId,
          customer_name:  name.trim(),
          customer_phone: phone.trim(),
          notes:          notes.trim() || null,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Booking failed. Please try again.')
        return
      }

      setSuccess(data.bookingReference)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"
  const labelClass = "block font-body text-sm font-medium text-brand-navy mb-1.5"

  // ── Success Screen ────────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 px-4">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <span className="text-3xl" aria-hidden="true">✓</span>
        </div>
        <h2 className="font-display text-3xl font-medium text-brand-navy mb-3">
          Booking Confirmed!
        </h2>
        <p className="font-body text-sm text-gray-500 mb-1">Your booking reference is:</p>
        <p className="font-display text-3xl font-semibold text-brand-gold mb-6">{success}</p>
        <p className="font-body text-sm text-gray-500 mb-8">
          We will contact you on WhatsApp to confirm your appointment details.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light"
          >
            Back to Home
          </button>
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#25D366] text-white font-body text-sm font-medium transition-all duration-150 hover:bg-[#1DA851]"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    )
  }

  // ── Booking Form ─────────────────────────────────────────────────────────────
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12 items-start">

        {/* Left — Form steps */}
        <div className="space-y-10">

          {/* Step 1 — Service */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 rounded-full bg-brand-navy text-brand-cream flex items-center justify-center flex-shrink-0">
                <span className="font-body text-xs font-medium">1</span>
              </div>
              <h2 className="font-display text-xl font-medium text-brand-navy">Choose Your Service</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICES.map((svc) => (
                <button
                  key={svc.value}
                  type="button"
                  onClick={() => setService(svc.value)}
                  className={cn(
                    'p-4 rounded-xl border-2 text-left transition-all duration-150',
                    service === svc.value
                      ? 'border-brand-gold bg-brand-gold/5'
                      : 'border-gray-200 hover:border-brand-gold',
                  )}
                >
                  <p className="font-display text-base font-medium text-brand-navy">{svc.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2 — Slot */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 rounded-full bg-brand-navy text-brand-cream flex items-center justify-center flex-shrink-0">
                <span className="font-body text-xs font-medium">2</span>
              </div>
              <h2 className="font-display text-xl font-medium text-brand-navy">Pick a Date &amp; Time</h2>
            </div>
            <SlotPicker slots={slots} selectedSlotId={slotId} onSelect={setSlotId} />
          </div>

          {/* Step 3 — Details */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 rounded-full bg-brand-navy text-brand-cream flex items-center justify-center flex-shrink-0">
                <span className="font-body text-xs font-medium">3</span>
              </div>
              <h2 className="font-display text-xl font-medium text-brand-navy">Your Details</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="bk-name" className={labelClass}>
                  Full Name <span className="text-status-error" aria-hidden="true">*</span>
                </label>
                <input id="bk-name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                  required aria-required="true" placeholder="Your full name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="bk-phone" className={labelClass}>
                  Phone Number <span className="text-status-error" aria-hidden="true">*</span>
                </label>
                <input id="bk-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                  required aria-required="true" placeholder="+234 800 000 0000" className={inputClass} />
                <p className="mt-1.5 font-body text-xs text-gray-400">Include your country code</p>
              </div>
              <div>
                <label htmlFor="bk-notes" className={labelClass}>
                  Notes <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <textarea id="bk-notes" value={notes} onChange={(e) => setNotes(e.target.value)}
                  rows={3} placeholder="Any special requests..." className={`${inputClass} resize-none`} />
              </div>
            </div>
          </div>

          {error && (
            <p className="font-body text-sm text-status-error" role="alert">{error}</p>
          )}
        </div>

        {/* Right — Sticky summary */}
        <div className="sticky top-24">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h3 className="font-display text-lg font-medium text-brand-navy mb-5">Booking Summary</h3>

            <div className="space-y-3 mb-6">
              {[
                { label: 'Service', value: service ? SERVICES.find((s) => s.value === service)?.label : '—' },
                { label: 'Date',    value: selectedSlot ? formatDateLong(selectedSlot.date) : '—' },
                { label: 'Time',    value: selectedSlot ? `${formatTime(selectedSlot.start_time)} – ${formatTime(selectedSlot.end_time)}` : '—' },
                { label: 'Name',    value: name || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-start justify-between gap-3">
                  <span className="font-body text-xs text-gray-400 uppercase tracking-wide flex-shrink-0">{label}</span>
                  <span className="font-body text-sm font-medium text-brand-navy text-right">{value}</span>
                </div>
              ))}
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? 'Confirming…' : 'Confirm Booking'}
            </button>

            <p className="font-body text-xs text-gray-400 text-center mt-3">
              We&apos;ll confirm via WhatsApp after booking
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
```

---

## TASK 12 — Build `app/(public)/booking/page.tsx`

Server component. Checks session server-side and redirects if not authenticated. Fetches available slots and passes to BookingForm.

```typescript
// app/(public)/booking/page.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import BookingForm from '@/components/booking/BookingForm'
import type { Metadata } from 'next'
import type { Slot } from '@/types'

export const metadata: Metadata = {
  title:       'Book an Appointment — Lawluxe Nails',
  description: 'Book a manicure, pedicure, wig revamp, or wigging appointment at Lawluxe Nails.',
}

export default async function BookingPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login?next=/booking')
  }

  const supabase = createServerSupabaseClient()
  const today    = new Date().toISOString().split('T')[0]

  const { data: slots } = await supabase
    .from('slots')
    .select('*')
    .eq('is_available', true)
    .gte('date', today)
    .order('date',       { ascending: true })
    .order('start_time', { ascending: true })

  return (
    <div className="min-h-screen bg-brand-cream">
      <div className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            Make a Reservation
          </p>
          <h1 className="font-display text-4xl font-semibold text-brand-navy">Book a Session</h1>
          <p className="font-body text-sm text-gray-400 mt-2">
            Logged in as{' '}
            <span className="text-brand-navy font-medium">{session.user?.email}</span>
          </p>
        </div>
      </div>

      <BookingForm
        slots={(slots ?? []) as Slot[]}
        customerName={session.user?.name ?? ''}
        customerEmail={session.user?.email ?? ''}
      />
    </div>
  )
}
```

---

## TASK 13 — Build `components/gallery/GalleryGrid.tsx`

```typescript
// components/gallery/GalleryGrid.tsx
'use client'

import { useState } from 'react'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import { Eye } from 'lucide-react'
import type { GalleryImage } from '@/types'

export default function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState(-1)

  if (!images.length) {
    return (
      <div className="text-center py-24">
        <span className="text-5xl mb-4 block" aria-hidden="true">💅</span>
        <p className="font-display text-xl text-brand-navy mb-2">Gallery coming soon</p>
        <p className="font-body text-sm text-gray-400">
          Check back soon — we&apos;re uploading our latest nail art.
        </p>
      </div>
    )
  }

  const slides = images.map((img) => ({
    src: img.cloudinary_url,
    alt: img.caption ?? 'Lawluxe Nails gallery image',
  }))

  return (
    <>
      <div className="columns-2 md:columns-3 gap-3 space-y-3">
        {images.map((img, i) => (
          <div
            key={img.id}
            className="relative break-inside-avoid rounded-xl overflow-hidden cursor-pointer group"
            onClick={() => setIndex(i)}
            role="button"
            tabIndex={0}
            aria-label={img.caption ?? `Gallery image ${i + 1}, click to enlarge`}
            onKeyDown={(e) => e.key === 'Enter' && setIndex(i)}
          >
            <img
              src={img.cloudinary_url}
              alt={img.caption ?? `Nail art gallery image ${i + 1}`}
              className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading={i < 6 ? 'eager' : 'lazy'}
            />
            <div className="absolute inset-0 bg-brand-navy/0 group-hover:bg-brand-navy/40 transition-all duration-150 flex items-center justify-center">
              <Eye className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
            </div>
            {img.caption && (
              <div className="absolute bottom-0 left-0 right-0 bg-brand-navy/70 py-2 px-3 translate-y-full group-hover:translate-y-0 transition-transform duration-150">
                <p className="font-body text-xs text-brand-cream">{img.caption}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={slides}
      />
    </>
  )
}
```

---

## TASK 14 — Build `app/(public)/gallery/page.tsx`

Replace the current stub:

```typescript
// app/(public)/gallery/page.tsx
import { getGalleryImages } from '@/lib/supabase'
import GalleryGrid from '@/components/gallery/GalleryGrid'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title:       'Gallery — Lawluxe Nails',
  description: 'Browse our gallery of custom nail art, manicures, and pedicures.',
}

export default async function GalleryPage() {
  const images = await getGalleryImages()

  return (
    <div className="min-h-screen bg-brand-cream">
      <div className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            Our Work
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4">
            Nail Gallery
          </h1>
          <p className="font-body text-base text-gray-500 max-w-xl mx-auto">
            Every nail tells a story. Browse our collection of designs, styles, and finishes crafted by the Lawluxe team.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <GalleryGrid images={images} />
      </div>

      <div className="bg-brand-navy py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl font-medium text-brand-cream mb-4">
            Love what you see?
          </h2>
          <p className="font-body text-sm text-brand-cream/60 mb-8">
            Book an appointment and let us create something beautiful for you.
          </p>
          <Link
            href="/booking"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-brand-gold text-brand-navy font-body text-sm font-medium tracking-wide transition-all duration-150 hover:bg-brand-gold-dark active:scale-[0.98]"
          >
            Book an Appointment
          </Link>
        </div>
      </div>
    </div>
  )
}
```

---

## TASK 15 — Build `app/(public)/about/page.tsx`

Replace the current stub. See design system §8 for layout guidance.

```typescript
// app/(public)/about/page.tsx
import Link from 'next/link'
import { ChevronRight, Sparkles, Droplets, Scissors, Crown } from 'lucide-react'
import { getSpecialists } from '@/lib/supabase'
import SpecialistCard    from '@/components/shared/SpecialistCard'
import CollageImageBlock from '@/components/shared/CollageImageBlock'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title:       'About Us — Lawluxe Nails',
  description: 'Learn about Lawluxe Nails — our story, mission, and the team behind every beautiful set.',
}

const services = [
  { icon: Sparkles, name: 'Manicure',   desc: 'From classic cuts to luxurious spa treatments.' },
  { icon: Droplets, name: 'Pedicure',   desc: 'Soft, clean, and beautifully polished feet.'  },
  { icon: Scissors, name: 'Wig Revamp', desc: 'Restore your wig to its former glory.'         },
  { icon: Crown,    name: 'Wigging',    desc: 'Natural-looking wig installation and styling.' },
]

const values = [
  { title: 'Premium Products',  desc: 'We use only high-quality, carefully selected nail products that are safe, long-lasting, and beautiful.' },
  { title: 'Expert Artistry',   desc: 'Every nail set is crafted with precision by trained specialists who take pride in every detail.'       },
  { title: 'Your Satisfaction', desc: 'We are not done until you love your nails. Your satisfaction is our highest priority, always.'         },
]

export default async function AboutPage() {
  const specialists = await getSpecialists()

  return (
    <div className="min-h-screen bg-brand-cream">

      {/* Page header */}
      <div className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">Our Story</p>
          <h1 className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4">About Lawluxe Nails</h1>
          <p className="font-body text-base text-gray-500 max-w-2xl mx-auto">
            We believe beautiful nails are more than an accessory — they&apos;re an expression of identity, confidence, and self-care.
          </p>
        </div>
      </div>

      {/* Brand story */}
      <section className="py-20 bg-brand-cream overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <CollageImageBlock />
            <div>
              <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-3">Who We Are</p>
              <h2 className="font-display text-3xl lg:text-4xl font-semibold text-brand-navy leading-tight mb-5">
                Nails That Shine With Expert Care And True Artistic Creativity
              </h2>
              <p className="font-body text-base text-gray-500 leading-relaxed mb-4">
                Lawluxe Nails was founded with a simple belief: every person deserves to feel luxurious. Our studio was built to be a haven — a place where you can sit back, relax, and trust that skilled hands are taking care of you.
              </p>
              <p className="font-body text-base text-gray-500 leading-relaxed mb-4">
                We use only the finest products, carefully chosen for their quality, safety, and long-lasting results. Whether you&apos;re coming in for a quick classic manicure or a full custom nail art session, we bring the same level of care and precision to every service.
              </p>
              <p className="font-body text-base text-gray-500 leading-relaxed mb-8">
                Based in Nigeria and serving clients locally and internationally through our online shop, Lawluxe is more than a nail studio — it&apos;s a luxury experience made accessible.
              </p>
              <div className="flex items-center gap-4 flex-wrap">
                <Link href="/booking" className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98]">
                  Book an Appointment
                </Link>
                <Link href="/shop" className="inline-flex items-center gap-1 font-body text-sm font-medium text-brand-navy hover:text-brand-gold transition-colors duration-150">
                  Browse the Shop <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">What We Do</p>
          <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-10">Our Services</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {services.map(({ icon: Icon, name, desc }) => (
              <div key={name} className="bg-brand-cream rounded-xl p-5 text-center">
                <div className="w-11 h-11 rounded-full bg-brand-navy flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-5 h-5 text-brand-gold" />
                </div>
                <h3 className="font-display text-base font-medium text-brand-navy mb-1">{name}</h3>
                <p className="font-body text-xs text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/services" className="inline-flex items-center gap-1 font-body text-sm font-medium text-brand-navy hover:text-brand-gold transition-colors duration-150">
              View all services &amp; pricing <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Specialists — only if DB has data */}
      {specialists.length > 0 && (
        <section className="py-16 bg-brand-cream">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">The Team</p>
            <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-3">Meet Our Specialists</h2>
            <p className="font-body text-sm text-gray-400 text-center max-w-xl mx-auto mb-12">
              Our team brings together creativity, skill, and a passion for nail artistry.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {specialists.map((s) => <SpecialistCard key={s.id} specialist={s} />)}
            </div>
          </div>
        </section>
      )}

      {/* Values */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2">Our Promise</p>
          <h2 className="font-display text-3xl font-medium text-brand-navy text-center mb-12">Why Choose Lawluxe</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map(({ title, desc }) => (
              <div key={title} className="text-center">
                <div className="w-12 h-12 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-5 h-5 text-brand-gold" />
                </div>
                <h3 className="font-display text-lg font-medium text-brand-navy mb-2">{title}</h3>
                <p className="font-body text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark CTA */}
      <section className="py-16 bg-brand-navy">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl font-medium text-brand-cream mb-4">
            Ready to experience Lawluxe?
          </h2>
          <p className="font-body text-sm text-brand-cream/60 mb-8">
            Book an appointment or explore our shop — luxury nails are just a click away.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/booking" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-brand-gold text-brand-navy font-body text-sm font-medium tracking-wide transition-all duration-150 hover:bg-brand-gold-dark active:scale-[0.98]">
              Book Now
            </Link>
            <Link href="/shop" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-transparent text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-cream/40 transition-all duration-150 hover:border-brand-cream active:scale-[0.98]">
              Shop Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
```

---

## TASK 16 — TypeScript check and build

```bash
pnpm tsc --noEmit
```

Common errors to watch for and fix:
- `Slot` type import missing in booking components — import from `@/types`
- `yet-another-react-lightbox` types — if missing, run `pnpm add -D @types/yet-another-react-lightbox` or add `// @ts-ignore` above the import line
- `(session.user as any)?.id` — needed because NextAuth doesn't type custom fields by default
- `columns-2 md:columns-3` — valid Tailwind v3 CSS columns utilities, not grid columns
- Missing `'use client'` on `BookingForm` or `SlotPicker`

Once TypeScript passes:

```bash
pnpm run build
```

Fix any build errors. Then commit:

```bash
git add .
git commit -m "feat: Phase 3 — customer auth, booking, gallery, about"
git push origin main
```

---

## PHASE 3 VERIFICATION CHECKLIST

### Auth
- [ ] `/register` renders with 4 fields (name, email, password, confirm)
- [ ] Registering a test account auto-redirects to `/booking`
- [ ] `/login` renders correctly
- [ ] Logging in with valid credentials redirects to `/`
- [ ] Logging in with wrong credentials shows error in red
- [ ] Visiting `/booking` logged out → redirects to `/login?next=/booking`
- [ ] Logging in from that redirect → goes back to `/booking`
- [ ] Login page shows "Sign in to book your appointment" subtitle when `?next=/booking`
- [ ] Login page shows green success banner when `?registered=1`

### Booking
- [ ] `/booking` shows page header with logged-in email
- [ ] 4 service radio cards render
- [ ] Date tabs render (seeded slots visible)
- [ ] Clicking a date tab shows time slots for that day
- [ ] Clicking a time slot selects it (highlighted in gold)
- [ ] Sticky summary card updates in real time
- [ ] Submitting without service → error "Please select a service"
- [ ] Submitting without slot → error "Please select a time slot"
- [ ] Full successful booking → confirmation screen with LLX-XXXXX reference
- [ ] Slot marked `is_available = false` in Supabase
- [ ] Booking row appears in `bookings` table

### Gallery
- [ ] `/gallery` renders page header
- [ ] Empty state shows if no images in DB
- [ ] If images exist: masonry grid renders
- [ ] Hover shows dark overlay + eye icon
- [ ] Click opens lightbox
- [ ] Lightbox navigation (prev/next) works
- [ ] Bottom dark CTA section renders with "Book an Appointment" link

### About
- [ ] `/about` renders all sections: header, brand story (collage + copy), services grid, specialists (if any), values, dark CTA
- [ ] CollageImageBlock shows two overlapping images (Unsplash fallbacks)
- [ ] "Book an Appointment" links to `/booking`
- [ ] "Browse the Shop" links to `/shop`
- [ ] "View all services & pricing" links to `/services`

### Build
- [ ] `pnpm tsc --noEmit` — zero errors
- [ ] `pnpm run build` — zero errors
- [ ] Committed and pushed to GitHub
- [ ] Vercel deploys successfully

---

## PHASE 3 COMPLETE

When every checklist item is ticked, reply with:

> **Phase 3 complete.**
> - Customer auth: register + login + booking redirect working ✓
> - Booking: 3-step form, slot picker, confirmation with LLX-XXXXX ✓
> - Gallery: masonry grid + lightbox ✓
> - About: full page complete ✓
> - Build: zero TypeScript errors, deployed to Vercel ✓
>
> Ready to begin Phase 4 — Admin Dashboard.