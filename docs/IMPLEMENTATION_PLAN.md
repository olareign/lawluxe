# Lawluxe Nails — Implementation Plan
**Version 5.0 — Includes Phase 5: Customer Account + Email Verification**

---

## Critical Rules (Non-Negotiable)

1. **Next.js 15.x only** — never `@latest`
2. **Tailwind CSS 3.4.17 only** — never v4
3. **Never `@apply` in CSS** — all styles in JSX `className` props
4. **Never `next/image` with local paths** — use `<img>` or `<Image>` with Cloudinary/Unsplash only
5. **`params` and `searchParams` must be `await`ed** in Next.js 15 page components
6. **`useSearchParams()` requires `<Suspense>`** wrapping
7. **`app/page.tsx` must not exist** — homepage at `app/(public)/page.tsx`
8. **`app/(public)/layout.tsx` must have `<main className="pt-16">`**
9. **`'use client'` first line** of every component using React hooks
10. **`MallocStackLogging` = macOS noise** — ignore it
11. **pnpm only** — never npm or yarn
12. **`postcss.config.js` must be `.js` not `.mjs`**
13. **TWO SEPARATE NextAuth instances** — customer and admin never share a cookie or secret

---

## Complete Folder Structure (v5.0)

```
app/
  (public)/
    layout.tsx              ← Navbar + Footer + CustomerSessionProvider + pt-16
    page.tsx                ← Homepage (9 sections)
    shop/page.tsx + [slug]/page.tsx
    cart/page.tsx
    booking/page.tsx        ← Uses customerAuthOptions
    gallery/page.tsx
    about/page.tsx
    services/page.tsx
    reviews/page.tsx
    faq/page.tsx
    location/page.tsx
    pricing/page.tsx
    account/                ← NEW
      page.tsx              ← Profile + bookings + notifications (login required)
    verify-email/           ← NEW
      page.tsx              ← Email verification landing
    resend-verification/    ← NEW
      page.tsx              ← Resend verification email form
    forgot-password/        ← NEW
      page.tsx              ← Request password reset
    reset-password/         ← NEW
      page.tsx              ← Set new password (token-based)

  (auth)/
    layout.tsx              ← Centred card + CustomerSessionProvider
    login/page.tsx
    register/page.tsx

  admin/
    layout.tsx              ← Uses adminAuthOptions + SidebarProvider
    login/page.tsx          ← Uses admin NextAuth directly
    page.tsx
    products/page.tsx
    orders/page.tsx
    bookings/page.tsx
    schedule/page.tsx
    gallery/page.tsx
    specialists/page.tsx
    testimonials/page.tsx
    services/page.tsx
    pricing/page.tsx
    faqs/page.tsx
    location/page.tsx

  api/
    auth/
      customer/
        [...nextauth]/route.ts   ← Customer NextAuth instance
      admin/
        [...nextauth]/route.ts   ← Admin NextAuth instance
      [...nextauth]/route.ts     ← Backwards compat → customer
    register/route.ts
    verify-email/route.ts        ← NEW
    resend-verification/route.ts ← NEW
    forgot-password/route.ts     ← NEW
    reset-password/route.ts      ← NEW
    account/route.ts             ← NEW (PATCH profile, DELETE account)
    bookings/route.ts + [id]/route.ts
    orders/route.ts + [id]/route.ts
    slots/route.ts + [id]/route.ts
    products/route.ts + [id]/route.ts
    gallery/route.ts + [id]/route.ts
    specialists/route.ts + [id]/route.ts
    testimonials/route.ts + [id]/route.ts
    services/route.ts + [id]/route.ts
    faqs/route.ts + [id]/route.ts
    pricing/route.ts + [id]/route.ts
    location/route.ts
    upload/route.ts

  layout.tsx
  globals.css

components/
  ui/ (unchanged)
  layout/
    Navbar.tsx              ← Auth-aware: shows Account dropdown when logged in
    Footer.tsx
  home/ (unchanged)
  shop/ (unchanged)
  cart/ (unchanged)
  booking/ (unchanged)
  gallery/ (unchanged)
  faq/ (unchanged)
  account/                  ← NEW
    ProfileTab.tsx
    BookingsTab.tsx
    NotificationsTab.tsx
  shared/ (unchanged)
  admin/ (unchanged)
  providers/
    CustomerSessionProvider.tsx  ← NEW

lib/
  supabase.ts
  supabase-server.ts
  auth-customer.ts          ← NEW — customer NextAuth options
  auth-admin.ts             ← NEW — admin NextAuth options
  auth.ts                   ← Updated — re-exports from both
  cloudinary.ts
  whatsapp.ts
  utils.ts
  images.ts
  email.ts                  ← NEW — Resend email sending functions

store/
  cart.ts

types/
  index.ts                  ← Updated with EmailVerificationToken, PasswordResetToken

middleware.ts               ← Updated — reads separate cookies per route
```

---

## Phase 1 ✅ COMPLETE
## Phase 2 ✅ COMPLETE
## Phase 2B ✅ COMPLETE
## Phase 2C ✅ COMPLETE
## Phase 3 ✅ COMPLETE
## Phase 4 ✅ COMPLETE
## Phase 4B — Admin Responsive ✅ COMPLETE
## Phase 4C — Auth Separation Fix ✅ (run 04e-auth-separation-fix.md)
## Phase 4D — Full Site Responsive ✅ (run 04d-full-site-responsive.md)

---

## Phase 5 — Customer Account + Email Verification + Auth-Aware Navbar

**Goal:** Customer email verification via Resend. Customer account page with profile, booking history, and notification preferences. Auth-aware navbar. Forgot/reset password flow. Admin and customer auth fully separated.

### Prerequisites
- Phase 4C (auth separation) must be complete
- Resend account created at resend.com
- `RESEND_API_KEY` and `RESEND_FROM_EMAIL` added to `.env.local` and Vercel

### Tasks

**5.1 Install Resend**
```bash
pnpm add resend
```

**5.2 Run Supabase migrations for Phase 5**
```sql
-- Add email_verified columns to customers
alter table customers
  add column if not exists email_verified        boolean    default false,
  add column if not exists email_verified_at     timestamptz,
  add column if not exists notification_reminders boolean   default true;

-- Email verification tokens
create table if not exists email_verification_tokens (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  token       text unique not null,
  expires_at  timestamptz not null,
  used_at     timestamptz,
  created_at  timestamptz default now()
);

-- Password reset tokens
create table if not exists password_reset_tokens (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  token       text unique not null,
  expires_at  timestamptz not null,
  used_at     timestamptz,
  created_at  timestamptz default now()
);
```

**5.3 Build `lib/email.ts`** — all Resend email functions

**5.4 Update `app/api/register/route.ts`** — send verification email after registration

**5.5 Build `/verify-email` page + `app/api/verify-email/route.ts`**

**5.6 Build `/resend-verification` page + API route**

**5.7 Build `/forgot-password` page + API route**

**5.8 Build `/reset-password` page + API route**

**5.9 Update `lib/auth-customer.ts`** — block unverified customers from logging in

**5.10 Build auth-aware Navbar** — shows Account dropdown when customer is logged in

**5.11 Build `/account` page** — profile, bookings, notifications tabs

**5.12 Build `app/api/account/route.ts`** — PATCH name/password, DELETE account

**5.13 TypeScript check + build + deploy**

**Deliverable:** Customers must verify email before logging in. Account page shows booking history and profile settings. Navbar shows sign-in/account state. Password reset flow works end to end.

---

## Middleware (v5.0)

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server'
import { getToken }                   from 'next-auth/jwt'

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname

  // Admin routes — read admin cookie only
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const adminToken = await getToken({
      req,
      secret:     process.env.NEXTAUTH_SECRET_ADMIN,
      cookieName: 'lawluxe-admin-session',
    })
    if (!adminToken || adminToken.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin/login', req.url))
    }
  }

  // Customer-only routes — read customer cookie only
  const customerOnlyPaths = ['/booking', '/account']
  if (customerOnlyPaths.some((p) => pathname.startsWith(p))) {
    const customerToken = await getToken({
      req,
      secret:     process.env.NEXTAUTH_SECRET_CUSTOMER,
      cookieName: 'lawluxe-customer-session',
    })
    if (!customerToken) {
      return NextResponse.redirect(
        new URL(`/login?next=${pathname}`, req.url),
      )
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/booking/:path*', '/account/:path*'],
}
```

---

## NextAuth Configs (v5.0)

### Customer (`lib/auth-customer.ts`)
- Provider: `customer` credentials → `customers` table
- Cookie: `lawluxe-customer-session`
- Secret: `NEXTAUTH_SECRET_CUSTOMER`
- Sign-in page: `/login`
- Blocks unverified: `if (!user.email_verified) return null`

### Admin (`lib/auth-admin.ts`)
- Provider: `admin` credentials → `admin_users` table
- Cookie: `lawluxe-admin-session` (path scoped to `/admin`)
- Secret: `NEXTAUTH_SECRET_ADMIN`
- Sign-in page: `/admin/login`

---

## Email Templates (Resend)

All emails use the same branded HTML structure:
- Background: `#FAF8F5`
- Heading: Georgia serif
- Body: Arial sans-serif
- Accent: `#C9A96E`
- CTA button: `#1A1A2E` background, white text

### Email functions in `lib/email.ts`
- `sendVerificationEmail(email, name, token)` — verification link
- `sendBookingConfirmation(email, name, booking)` — booking details
- `sendBookingReminder(email, name, booking)` — 24h before
- `sendPasswordReset(email, name, token)` — reset link