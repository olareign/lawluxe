# Lawluxe Nails — Auth Separation Fix Prompt
# Split Customer and Admin into Two Completely Independent NextAuth Instances

---

## THE PROBLEM

NextAuth currently uses a single shared session cookie (`next-auth.session-token`). When the admin logs in at `/admin/login`, their JWT is stored in the same cookie the public site reads. This causes:

1. Admin appears logged in on the public-facing customer site
2. Customer tokens could theoretically be read on admin pages
3. No true separation of concern between admin and customer authentication

## THE SOLUTION

Split NextAuth into **two completely independent instances**, each with:
- Its own API route (`/api/auth/customer/` and `/api/auth/admin/`)
- Its own cookie name
- Its own secret
- Its own session scope

The public site only ever reads the customer session. The admin dashboard only ever reads the admin session. They never cross-read each other.

---

## ABSOLUTE RULES

1. **Do not break any existing functionality** — booking, registration, WhatsApp orders must all keep working
2. **`pnpm tsc --noEmit` after every task** — fix all errors before proceeding
3. **Never use `@apply` in CSS**
4. **Test both auth flows** after every task before moving on

---

## TASK 1 — Add two new environment variables

Open `.env.local` and add two separate secrets — one per auth instance:

```bash
# Add these two lines to .env.local

NEXTAUTH_SECRET_CUSTOMER=your-customer-secret-min-32-chars-here
NEXTAUTH_SECRET_ADMIN=your-admin-secret-min-32-chars-here
```

Generate two strong random strings. Run this in your terminal:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use the first output for `NEXTAUTH_SECRET_CUSTOMER` and the second for `NEXTAUTH_SECRET_ADMIN`.

Also add both to your Vercel environment variables (Settings → Environment Variables).

**Keep `NEXTAUTH_SECRET` as well** — some internal NextAuth imports may still reference it as a fallback.

---

## TASK 2 — Create `lib/auth-customer.ts`

This is the NextAuth config for customer auth only. It handles ONLY the `customers` table. It uses a dedicated cookie name so it never conflicts with the admin session.

```typescript
// lib/auth-customer.ts
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider       from 'next-auth/providers/credentials'
import bcrypt                    from 'bcryptjs'
import { createServerSupabaseClient } from './supabase-server'

export const customerAuthOptions: NextAuthOptions = {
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
          .eq('email', credentials.email.toLowerCase().trim())
          .single()

        if (!user) return null

        // Block unverified customers
        if (!user.email_verified) return null

        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null

        return {
          id:    user.id,
          email: user.email,
          name:  user.name,
          role:  'customer',
        }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  secret:  process.env.NEXTAUTH_SECRET_CUSTOMER,
  cookies: {
    sessionToken: {
      name:    'lawluxe-customer-session',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path:     '/',
        secure:   process.env.NODE_ENV === 'production',
      },
    },
  },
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

## TASK 3 — Create `lib/auth-admin.ts`

This is the NextAuth config for admin auth only. It handles ONLY the `admin_users` table. Uses a completely separate cookie.

```typescript
// lib/auth-admin.ts
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider       from 'next-auth/providers/credentials'
import bcrypt                    from 'bcryptjs'
import { createServerSupabaseClient } from './supabase-server'

export const adminAuthOptions: NextAuthOptions = {
  providers: [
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
          .eq('email', credentials.email.toLowerCase().trim())
          .single()

        if (!user) return null

        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null

        return {
          id:    user.id,
          email: user.email,
          name:  'Admin',
          role:  'admin',
        }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  secret:  process.env.NEXTAUTH_SECRET_ADMIN,
  cookies: {
    sessionToken: {
      name:    'lawluxe-admin-session',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path:     '/admin',        // ← Admin cookie scoped to /admin path only
        secure:   process.env.NODE_ENV === 'production',
      },
    },
  },
  pages: {
    signIn: '/admin/login',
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

## TASK 4 — Create two separate NextAuth API routes

### Customer auth route

```typescript
// app/api/auth/customer/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { customerAuthOptions } from '@/lib/auth-customer'

const handler = NextAuth(customerAuthOptions)
export { handler as GET, handler as POST }
```

### Admin auth route

```typescript
// app/api/auth/admin/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'

const handler = NextAuth(adminAuthOptions)
export { handler as GET, handler as POST }
```

### Keep the old route temporarily

Update `app/api/auth/[...nextauth]/route.ts` to route to customer by default (for backwards compatibility with any existing NextAuth client calls):

```typescript
// app/api/auth/[...nextauth]/route.ts
// Kept for backwards compatibility — routes to customer auth
import NextAuth from 'next-auth'
import { customerAuthOptions } from '@/lib/auth-customer'

const handler = NextAuth(customerAuthOptions)
export { handler as GET, handler as POST }
```

---

## TASK 5 — Update `lib/auth.ts` (keep for backwards compatibility)

Some server components may import `authOptions` from `lib/auth.ts`. Update it to re-export from the new files so nothing breaks:

```typescript
// lib/auth.ts
// Re-exports for backwards compatibility
// All new code should import from lib/auth-customer.ts or lib/auth-admin.ts directly

export { customerAuthOptions as authOptions } from './auth-customer'
export { customerAuthOptions }               from './auth-customer'
export { adminAuthOptions }                  from './auth-admin'
```

---

## TASK 6 — Update all admin server components to use `adminAuthOptions`

Every server component inside `app/admin/` that calls `getServerSession` must use `adminAuthOptions`, not `authOptions`.

Open each of these files and update the import and call:

**Files to update:**
- `app/admin/layout.tsx`
- `app/admin/page.tsx` (if it calls getServerSession directly)

**Change pattern — in every admin server file:**

```typescript
// BEFORE
import { authOptions } from '@/lib/auth'
const session = await getServerSession(authOptions)

// AFTER
import { adminAuthOptions } from '@/lib/auth-admin'
const session = await getServerSession(adminAuthOptions)
```

**Also update all admin API routes** that check for admin session:

Files to update (open each and apply the change):
- `app/api/orders/[id]/route.ts`
- `app/api/bookings/[id]/route.ts`
- `app/api/slots/route.ts`
- `app/api/slots/[id]/route.ts`
- `app/api/gallery/route.ts`
- `app/api/gallery/[id]/route.ts`
- `app/api/specialists/route.ts`
- `app/api/specialists/[id]/route.ts`
- `app/api/testimonials/route.ts`
- `app/api/testimonials/[id]/route.ts`
- `app/api/products/route.ts`
- `app/api/products/[id]/route.ts`
- `app/api/services/route.ts`
- `app/api/services/[id]/route.ts`
- `app/api/faqs/route.ts`
- `app/api/faqs/[id]/route.ts`
- `app/api/pricing/route.ts`
- `app/api/pricing/[id]/route.ts`
- `app/api/location/route.ts`
- `app/api/upload/route.ts`

In every admin API route, change:
```typescript
// BEFORE
import { authOptions } from '@/lib/auth'
const session = await getServerSession(authOptions)

// AFTER
import { adminAuthOptions } from '@/lib/auth-admin'
const session = await getServerSession(adminAuthOptions)
```

---

## TASK 7 — Update all customer server components to use `customerAuthOptions`

**Files to update:**
- `app/api/register/route.ts`
- `app/api/bookings/route.ts` (the POST handler checks customer session)
- `app/(public)/booking/page.tsx`

**Change pattern:**
```typescript
// BEFORE
import { authOptions } from '@/lib/auth'
const session = await getServerSession(authOptions)

// AFTER
import { customerAuthOptions } from '@/lib/auth-customer'
const session = await getServerSession(customerAuthOptions)
```

---

## TASK 8 — Update the admin login page to use the admin provider

Open `app/admin/login/page.tsx`. The `signIn` call must explicitly use the admin provider and point to the admin auth URL.

```typescript
// app/admin/login/page.tsx
'use client'

import { useState } from 'react'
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

    try {
      // Call admin auth endpoint directly — do NOT use NextAuth signIn() from next-auth/react
      // because that would use the default /api/auth route (customer)
      const res = await fetch('/api/auth/admin/callback/admin', {
        method:  'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body:    new URLSearchParams({
          email,
          password,
          csrfToken: await getCsrfToken(),
          callbackUrl: '/admin',
          json: 'true',
        }),
      })

      if (res.ok) {
        router.push('/admin')
        router.refresh()
      } else {
        setError('Invalid email or password.')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function getCsrfToken(): Promise<string> {
    const res  = await fetch('/api/auth/admin/csrf')
    const data = await res.json()
    return data.csrfToken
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
            <label htmlFor="email" className="block font-body text-sm font-medium text-brand-navy mb-1.5">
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
            <label htmlFor="password" className="block font-body text-sm font-medium text-brand-navy mb-1.5">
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
            <p className="font-body text-xs text-status-error" role="alert">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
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

## TASK 9 — Update the customer login page to use customerAuthOptions

Open `app/(auth)/login/page.tsx`. The `signIn` call must explicitly use the customer provider:

```typescript
// In the LoginForm component, the signIn call:
const result = await signIn('customer', {
  email,
  password,
  redirect:    false,
  callbackUrl: next,
})
```

This is already using `'customer'` as the provider ID. However, we need to ensure it's calling the customer auth route, not the default. Add the `basePath` option via the NextAuth provider configuration.

In `app/(public)/layout.tsx` or `app/layout.tsx`, wrap the public app with a `SessionProvider` that points to the customer auth base path:

First, create `components/providers/CustomerSessionProvider.tsx`:

```typescript
// components/providers/CustomerSessionProvider.tsx
'use client'

import { SessionProvider } from 'next-auth/react'

export default function CustomerSessionProvider({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SessionProvider basePath="/api/auth/customer">
      {children}
    </SessionProvider>
  )
}
```

Then update `app/(public)/layout.tsx` to wrap with it:

```typescript
// app/(public)/layout.tsx
import Navbar                   from '@/components/layout/Navbar'
import Footer                   from '@/components/layout/Footer'
import CustomerSessionProvider  from '@/components/providers/CustomerSessionProvider'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <CustomerSessionProvider>
      <Navbar />
      <main className="pt-16">{children}</main>
      <Footer />
    </CustomerSessionProvider>
  )
}
```

Also wrap `app/(auth)/layout.tsx`:

```typescript
// app/(auth)/layout.tsx
import CustomerSessionProvider from '@/components/providers/CustomerSessionProvider'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <CustomerSessionProvider>
      <main className="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-12">
        {children}
      </main>
    </CustomerSessionProvider>
  )
}
```

---

## TASK 10 — Update middleware to use the correct cookies

The middleware currently reads from the default NextAuth cookie. Update it to read from each instance's specific cookie.

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server'
import { getToken }                   from 'next-auth/jwt'

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname

  // ── Admin routes ─────────────────────────────────────────────────
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const adminToken = await getToken({
      req,
      secret:      process.env.NEXTAUTH_SECRET_ADMIN,
      cookieName:  'lawluxe-admin-session',
    })

    if (!adminToken || adminToken.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin/login', req.url))
    }
  }

  // ── Booking route ─────────────────────────────────────────────────
  if (pathname.startsWith('/booking')) {
    const customerToken = await getToken({
      req,
      secret:      process.env.NEXTAUTH_SECRET_CUSTOMER,
      cookieName:  'lawluxe-customer-session',
    })

    if (!customerToken) {
      return NextResponse.redirect(new URL('/login?next=/booking', req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/booking/:path*'],
}
```

---

## TASK 11 — Update the admin layout session check

Open `app/admin/layout.tsx`. Update the session check to use the admin cookie directly:

```typescript
// app/admin/layout.tsx
import { getServerSession }  from 'next-auth'
import { adminAuthOptions }   from '@/lib/auth-admin'
import { redirect }           from 'next/navigation'
import { SidebarProvider }    from '@/components/admin/AdminSidebarContext'
import AdminSidebar           from '@/components/admin/AdminSidebar'
import AdminMainContent       from '@/components/admin/AdminMainContent'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(adminAuthOptions)

  if (!session || (session.user as any)?.role !== 'admin') {
    redirect('/admin/login')
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-gray-100">
        <AdminSidebar />
        <AdminMainContent>
          {children}
        </AdminMainContent>
      </div>
    </SidebarProvider>
  )
}
```

---

## TASK 12 — Update the Navbar to read customer session only

Open `components/layout/Navbar.tsx`. If it uses `useSession()`, ensure it's inside the `CustomerSessionProvider` context (which it will be, since it's inside `(public)/layout.tsx`). The navbar should only ever see a customer session — never an admin session.

If the navbar currently doesn't show any auth state (just cart + Book Now), no changes are needed here. Verify the navbar does NOT call `getServerSession` or `useSession` directly without the customer provider context.

---

## TASK 13 — Update the booking page session check

Open `app/(public)/booking/page.tsx`. Update to use customer auth:

```typescript
import { getServerSession }     from 'next-auth'
import { customerAuthOptions }   from '@/lib/auth-customer'

// In the page component:
const session = await getServerSession(customerAuthOptions)
if (!session) {
  redirect('/login?next=/booking')
}
```

---

## TASK 14 — Update `app/api/bookings/route.ts` session check

The booking POST must verify a customer session (not admin):

```typescript
import { customerAuthOptions } from '@/lib/auth-customer'

// In the POST handler:
const session = await getServerSession(customerAuthOptions)
if (!session) {
  return Response.json({ error: 'You must be logged in to book.' }, { status: 401 })
}
```

---

## TASK 15 — Add admin sign-out to the sidebar

The admin sidebar's sign-out button currently uses NextAuth's `signOut()` from `next-auth/react`. Since the admin now has a separate session, we need to call sign-out against the admin auth endpoint.

Open `components/admin/AdminSidebar.tsx`. Update the logout:

```typescript
// BEFORE
import { signOut } from 'next-auth/react'
// ...
onClick={() => signOut({ callbackUrl: '/admin/login' })}

// AFTER — call admin signout endpoint directly
onClick={async () => {
  await fetch('/api/auth/admin/signout', { method: 'POST' })
  window.location.href = '/admin/login'
}}
```

---

## TASK 16 — TypeScript check and verification

```bash
pnpm tsc --noEmit
```

Fix every error. Common issues:
- Import paths for `auth-customer` vs `auth-admin`
- `getToken` import from `next-auth/jwt`
- Missing `basePath` type on `SessionProvider`

Then test manually:

**Test 1 — Complete separation:**
1. Open browser in normal window
2. Log in as admin at `/admin/login`
3. Open a new tab → go to `localhost:3000`
4. **Expected:** Navbar shows no logged-in state. User appears as guest.
5. Try going to `localhost:3000/booking` — **Expected:** Redirected to login (admin session does NOT grant booking access)

**Test 2 — Customer session doesn't affect admin:**
1. Log in as a customer at `/login`
2. Open new tab → go to `localhost:3000/admin`
3. **Expected:** Redirected to `/admin/login` (customer session does NOT grant admin access)

**Test 3 — Both sessions can coexist:**
1. Log in as customer in normal window
2. Open incognito → log in as admin at `/admin/login`
3. Both should work independently in their own windows

```bash
git add .
git commit -m "fix: split auth into separate customer and admin NextAuth instances"
git push origin main
```

---

## VERIFICATION CHECKLIST

- [ ] Admin login at `/admin/login` works with admin credentials
- [ ] After admin login, public site (`/`) shows no logged-in state
- [ ] Admin session does NOT redirect to `/booking` (it redirects to `/login`)
- [ ] Customer login at `/login` works with customer credentials
- [ ] After customer login, `/admin` redirects to `/admin/login`
- [ ] Customer session is visible in the public navbar (if auth-aware navbar is built)
- [ ] Booking flow works: customer login → `/booking` → book successfully
- [ ] Admin dashboard works: all 12 panels load, CRUD operations work
- [ ] `pnpm tsc --noEmit` — zero errors
- [ ] `pnpm run build` — zero errors