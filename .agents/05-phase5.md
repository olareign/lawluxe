# Lawluxe Nails — Phase 5 Agent Prompt
# Customer Account + Email Verification + Auth-Aware Navbar

---

## YOUR ROLE

You are building Phase 5 of the Lawluxe Nails site. Phases 1–4 are complete including the auth separation fix (04e). The admin and customer auth instances are now separate.

Phase 5 adds:
1. Email verification on signup (via Resend)
2. Forgot password / reset password flow
3. Auth-aware navbar (shows customer name + account dropdown when logged in)
4. Customer account page (`/account`) with profile, bookings, notifications
5. Customer sign-out from the navbar

Execute every task completely and in order. Do not skip, summarise, or ask for confirmation before starting.

---

## PREREQUISITES — STOP AND VERIFY BEFORE TASK 1

1. **Phase 4C (auth separation) is complete** — two NextAuth instances exist, admin login at `/admin/login` does NOT appear as logged in on the public site.
2. **Resend account exists** — go to resend.com, create a free account, verify your domain (or use the default `onboarding@resend.dev` for testing).
3. **Environment variables are set** in `.env.local`:
   ```
   RESEND_API_KEY=re_your_key_here
   RESEND_FROM_EMAIL=noreply@lawluxenails.com
   ```
   For testing without a domain, use:
   ```
   RESEND_FROM_EMAIL=onboarding@resend.dev
   ```

If any prerequisite is not met, stop and complete it before Task 1.

---

## ABSOLUTE RULES

1. **`'use client'` first line** of every component using hooks
2. **`params` and `searchParams` must be `await`ed** in Next.js 15
3. **`useSearchParams()` needs `<Suspense>`** at page level
4. **Never `@apply` in CSS** — all Tailwind in JSX `className` props
5. **Do not touch admin pages** — only public pages, auth pages, API routes, and `lib/` files
6. **All customer auth operations use `customerAuthOptions`** from `lib/auth-customer.ts`
7. **`pnpm tsc --noEmit` after every task** — fix all errors before proceeding

---

## TASK 1 — Install Resend

```bash
pnpm add resend
```

Confirm `resend` appears in `package.json` dependencies.

---

## TASK 2 — Run Supabase migrations

Go to **Supabase → SQL Editor → New query** and run:

```sql
-- Add columns to customers table
alter table customers
  add column if not exists email_verified         boolean    default false,
  add column if not exists email_verified_at      timestamptz,
  add column if not exists notification_reminders boolean    default true;

-- For existing customers (already registered before Phase 5),
-- mark them as verified so they're not locked out
update customers set email_verified = true where email_verified is false or email_verified is null;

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

Verify in Table Editor that:
- `customers` table has `email_verified`, `email_verified_at`, `notification_reminders` columns
- `email_verification_tokens` table exists
- `password_reset_tokens` table exists

---

## TASK 3 — Update TypeScript types

Open `types/index.ts` and add at the bottom:

```typescript
// ─── Phase 5 types ────────────────────────────────────────────────────────────

export interface EmailVerificationToken {
  id:          string
  customer_id: string
  token:       string
  expires_at:  string
  used_at:     string | null
  created_at:  string
}

export interface PasswordResetToken {
  id:          string
  customer_id: string
  token:       string
  expires_at:  string
  used_at:     string | null
  created_at:  string
}

// Update Customer to include new fields
// (Replace the existing Customer interface with this)
export interface Customer {
  id:                      string
  name:                    string
  email:                   string
  email_verified:          boolean
  email_verified_at:       string | null
  notification_reminders:  boolean
  created_at:              string
}
```

---

## TASK 4 — Build `lib/email.ts`

```typescript
// lib/email.ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM   = process.env.RESEND_FROM_EMAIL ?? 'onboarding@resend.dev'
const BASE   = process.env.NEXTAUTH_URL       ?? 'http://localhost:3000'

// ─── Shared HTML layout ───────────────────────────────────────────────────────
function emailLayout(content: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Lawluxe Nails</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF8F5;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF8F5;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
          <!-- Header -->
          <tr>
            <td style="background-color:#1A1A2E;padding:24px 32px;border-radius:12px 12px 0 0;text-align:center;">
              <h1 style="margin:0;font-family:Georgia,serif;font-size:22px;font-weight:600;color:#FAF8F5;letter-spacing:0.5px;">
                Lawluxe Nails
              </h1>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="background-color:#ffffff;padding:32px;border-left:1px solid #E8E6E1;border-right:1px solid #E8E6E1;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#F0EDE8;padding:20px 32px;border-radius:0 0 12px 12px;border:1px solid #E8E6E1;border-top:none;text-align:center;">
              <p style="margin:0;font-size:12px;color:#A8A49C;">
                © ${new Date().getFullYear()} Lawluxe Nails · Nigeria<br />
                <a href="${BASE}" style="color:#C9A96E;text-decoration:none;">Visit our website</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function ctaButton(href: string, label: string): string {
  return `
<div style="text-align:center;margin:28px 0;">
  <a href="${href}"
     style="display:inline-block;background-color:#1A1A2E;color:#FAF8F5;
            font-family:Arial,sans-serif;font-size:14px;font-weight:600;
            text-decoration:none;padding:14px 32px;border-radius:6px;
            letter-spacing:0.5px;">
    ${label}
  </a>
</div>`
}

function bodyText(text: string): string {
  return `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4A4A4A;">${text}</p>`
}

function heading(text: string): string {
  return `<h2 style="margin:0 0 20px;font-family:Georgia,serif;font-size:22px;font-weight:600;color:#1A1A2E;">${text}</h2>`
}

// ─── Send functions ───────────────────────────────────────────────────────────

export async function sendVerificationEmail(
  email:  string,
  name:   string,
  token:  string,
): Promise<void> {
  const link = `${BASE}/verify-email?token=${token}`

  await resend.emails.send({
    from:    FROM,
    to:      email,
    subject: 'Verify your Lawluxe Nails account',
    html:    emailLayout(`
      ${heading(`Hi ${name}, welcome to Lawluxe Nails! 💅`)}
      ${bodyText('Thank you for creating an account. Please verify your email address to complete your registration and unlock booking access.')}
      ${ctaButton(link, 'Verify Email Address')}
      ${bodyText('This link expires in <strong>24 hours</strong>. If you did not create an account, you can safely ignore this email.')}
      <p style="margin:16px 0 0;font-size:13px;color:#A8A49C;">Or paste this link in your browser:<br/>
        <a href="${link}" style="color:#C9A96E;word-break:break-all;">${link}</a>
      </p>
    `),
  })
}

export async function sendPasswordResetEmail(
  email:  string,
  name:   string,
  token:  string,
): Promise<void> {
  const link = `${BASE}/reset-password?token=${token}`

  await resend.emails.send({
    from:    FROM,
    to:      email,
    subject: 'Reset your Lawluxe Nails password',
    html:    emailLayout(`
      ${heading('Password Reset Request')}
      ${bodyText(`Hi ${name}, we received a request to reset your password.`)}
      ${ctaButton(link, 'Reset My Password')}
      ${bodyText('This link expires in <strong>1 hour</strong>. If you did not request a password reset, you can safely ignore this email — your password will not change.')}
    `),
  })
}

export async function sendBookingConfirmation(
  email:   string,
  name:    string,
  booking: {
    reference:   string
    service:     string
    date:        string
    time:        string
  },
): Promise<void> {
  await resend.emails.send({
    from:    FROM,
    to:      email,
    subject: `Booking Confirmed — ${booking.reference}`,
    html:    emailLayout(`
      ${heading('Your Booking is Confirmed! ✓')}
      ${bodyText(`Hi ${name}, your appointment has been confirmed. Here are your details:`)}
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;border:1px solid #E8E6E1;border-radius:8px;overflow:hidden;">
        ${[
          ['Reference',  booking.reference],
          ['Service',    booking.service],
          ['Date',       booking.date],
          ['Time',       booking.time],
        ].map(([label, value], i) => `
          <tr style="background-color:${i % 2 === 0 ? '#FAF8F5' : '#ffffff'};">
            <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#6B6A6A;width:120px;">${label}</td>
            <td style="padding:12px 16px;font-size:14px;color:#1A1A2E;font-weight:500;">${value}</td>
          </tr>
        `).join('')}
      </table>
      ${bodyText('We will be in touch via WhatsApp to confirm any final details. We look forward to seeing you!')}
      ${ctaButton(`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`, 'Chat on WhatsApp')}
    `),
  })
}

export async function sendBookingReminder(
  email:   string,
  name:    string,
  booking: {
    reference: string
    service:   string
    date:      string
    time:      string
  },
): Promise<void> {
  await resend.emails.send({
    from:    FROM,
    to:      email,
    subject: `Reminder: Your appointment tomorrow — ${booking.reference}`,
    html:    emailLayout(`
      ${heading('Your appointment is tomorrow! 💅')}
      ${bodyText(`Hi ${name}, just a friendly reminder that your Lawluxe Nails appointment is tomorrow.`)}
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;border:1px solid #E8E6E1;border-radius:8px;overflow:hidden;">
        ${[
          ['Service', booking.service],
          ['Date',    booking.date],
          ['Time',    booking.time],
        ].map(([label, value], i) => `
          <tr style="background-color:${i % 2 === 0 ? '#FAF8F5' : '#ffffff'};">
            <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#6B6A6A;width:120px;">${label}</td>
            <td style="padding:12px 16px;font-size:14px;color:#1A1A2E;font-weight:500;">${value}</td>
          </tr>
        `).join('')}
      </table>
      ${bodyText('Need to cancel or reschedule? Please contact us at least 24 hours in advance.')}
      ${ctaButton(`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`, 'Contact Us on WhatsApp')}
    `),
  })
}
```

---

## TASK 5 — Update `app/api/register/route.ts` to send verification email

```typescript
// app/api/register/route.ts
import bcrypt                   from 'bcryptjs'
import crypto                   from 'crypto'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { sendVerificationEmail }      from '@/lib/email'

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

    // Check duplicate email
    const { data: existing } = await supabase
      .from('customers')
      .select('id')
      .eq('email', email.toLowerCase().trim())
      .single()

    if (existing) {
      return Response.json({ error: 'An account with this email already exists.' }, { status: 409 })
    }

    const password_hash = await bcrypt.hash(password, 12)

    // Insert customer (unverified)
    const { data: customer, error: insertError } = await supabase
      .from('customers')
      .insert({
        name:           name.trim(),
        email:          email.toLowerCase().trim(),
        password_hash,
        email_verified: false,
      })
      .select('id')
      .single()

    if (insertError || !customer) throw insertError

    // Generate verification token (expires in 24 hours)
    const token     = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

    await supabase.from('email_verification_tokens').insert({
      customer_id: customer.id,
      token,
      expires_at:  expiresAt,
    })

    // Send verification email
    await sendVerificationEmail(email.toLowerCase().trim(), name.trim(), token)

    return Response.json({ ok: true, message: 'Verification email sent.' }, { status: 201 })
  } catch (err) {
    console.error('POST /api/register:', err)
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
```

---

## TASK 6 — Update `app/(auth)/register/page.tsx`

After successful registration, show a "check your email" message instead of auto-signing in (since the account is now unverified).

```typescript
// app/(auth)/register/page.tsx
'use client'

import { useState }   from 'react'
import Link           from 'next/link'
import { Mail }       from 'lucide-react'

export default function RegisterPage() {
  const [name,            setName]            = useState('')
  const [email,           setEmail]           = useState('')
  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error,           setError]           = useState('')
  const [loading,         setLoading]         = useState(false)
  const [sent,            setSent]            = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) { setError('Passwords do not match.');              return }
    if (password.length < 8)          { setError('Password must be at least 8 characters.'); return }

    setLoading(true)
    try {
      const res  = await fetch('/api/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name, email, password }),
      })
      const data = await res.json()

      if (!res.ok) { setError(data.error ?? 'Registration failed.'); return }

      setSent(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"
  const labelClass = "block font-body text-sm font-medium text-brand-navy mb-1.5"

  // Success state — show "check your email"
  if (sent) {
    return (
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto mb-5">
          <Mail className="w-8 h-8 text-brand-gold" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-brand-navy mb-3">
          Check your email
        </h1>
        <p className="font-body text-sm text-gray-500 mb-2">
          We&apos;ve sent a verification link to <strong>{email}</strong>.
        </p>
        <p className="font-body text-sm text-gray-500 mb-6">
          Click the link in the email to verify your account and gain booking access.
        </p>
        <p className="font-body text-xs text-gray-400">
          Didn&apos;t receive it?{' '}
          <Link href="/resend-verification" className="text-brand-navy hover:text-brand-gold transition-colors duration-150 underline">
            Resend verification email
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
      <div className="text-center mb-8">
        <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
          Lawluxe Nails
        </Link>
        <p className="font-body text-sm text-gray-400 mt-1">Create your account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelClass}>Full Name <span className="text-status-error" aria-hidden="true">*</span></label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required aria-required="true" placeholder="Amara Johnson" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email Address <span className="text-status-error" aria-hidden="true">*</span></label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required aria-required="true" placeholder="you@example.com" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Password <span className="text-status-error" aria-hidden="true">*</span></label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required aria-required="true" placeholder="Min. 8 characters" className={inputClass} />
        </div>
        <div>
          <label htmlFor="confirm" className={labelClass}>Confirm Password <span className="text-status-error" aria-hidden="true">*</span></label>
          <input id="confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required aria-required="true" placeholder="Repeat your password" className={inputClass} />
        </div>
        {error && <p className="font-body text-xs text-status-error" role="alert">{error}</p>}
        <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed">
          {loading ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="font-body text-sm text-gray-400 text-center mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-brand-navy font-medium hover:text-brand-gold transition-colors duration-150">Sign in</Link>
      </p>
    </div>
  )
}
```

---

## TASK 7 — Build `app/api/verify-email/route.ts`

```typescript
// app/api/verify-email/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function GET(req: Request) {
  const url   = new URL(req.url)
  const token = url.searchParams.get('token')

  if (!token) {
    return Response.redirect(new URL('/verify-email?error=missing', req.url))
  }

  const supabase = createServerSupabaseClient()

  const { data: record } = await supabase
    .from('email_verification_tokens')
    .select('*, customers(id, email)')
    .eq('token', token)
    .single()

  if (!record) {
    return Response.redirect(new URL('/verify-email?error=invalid', req.url))
  }

  if (record.used_at) {
    return Response.redirect(new URL('/verify-email?error=used', req.url))
  }

  if (new Date(record.expires_at) < new Date()) {
    return Response.redirect(new URL('/verify-email?error=expired', req.url))
  }

  // Mark token as used + mark customer as verified
  await Promise.all([
    supabase
      .from('email_verification_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('id', record.id),
    supabase
      .from('customers')
      .update({ email_verified: true, email_verified_at: new Date().toISOString() })
      .eq('id', record.customer_id),
  ])

  return Response.redirect(new URL('/login?verified=1', req.url))
}
```

---

## TASK 8 — Build `/verify-email` page

```typescript
// app/(public)/verify-email/page.tsx
import { Suspense }  from 'react'
import Link          from 'next/link'
import { CheckCircle, XCircle, Clock, Mail } from 'lucide-react'

function VerifyEmailContent({ searchParams }: { searchParams: { error?: string; token?: string } }) {
  const error = searchParams.error

  if (error) {
    const messages: Record<string, { icon: typeof XCircle; title: string; body: string; color: string }> = {
      invalid:  { icon: XCircle,      title: 'Invalid link',         body: 'This verification link is invalid. Please request a new one.',    color: 'text-red-500'    },
      expired:  { icon: Clock,        title: 'Link expired',         body: 'This verification link has expired. Links are valid for 24 hours.', color: 'text-yellow-600' },
      used:     { icon: CheckCircle,  title: 'Already verified',     body: 'This link has already been used. You can sign in now.',            color: 'text-green-600'  },
      missing:  { icon: XCircle,      title: 'Missing token',        body: 'No verification token found in this link.',                        color: 'text-red-500'    },
    }
    const cfg  = messages[error] ?? messages.invalid
    const Icon = cfg.icon

    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 text-center">
          <Icon className={`w-12 h-12 mx-auto mb-4 ${cfg.color}`} />
          <h1 className="font-display text-2xl font-semibold text-brand-navy mb-3">{cfg.title}</h1>
          <p className="font-body text-sm text-gray-500 mb-6">{cfg.body}</p>
          {error !== 'used' ? (
            <Link href="/resend-verification" className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium w-full sm:w-auto hover:bg-brand-navy-light transition-colors duration-150">
              Resend Verification Email
            </Link>
          ) : (
            <Link href="/login" className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium w-full sm:w-auto hover:bg-brand-navy-light transition-colors duration-150">
              Sign In
            </Link>
          )}
        </div>
      </div>
    )
  }

  // No token, no error — just the waiting state
  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-16">
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 text-center">
        <Mail className="w-12 h-12 text-brand-gold mx-auto mb-4" />
        <h1 className="font-display text-2xl font-semibold text-brand-navy mb-3">Verify your email</h1>
        <p className="font-body text-sm text-gray-500 mb-6">Check your inbox and click the verification link we sent you.</p>
        <Link href="/resend-verification" className="font-body text-sm text-brand-navy hover:text-brand-gold transition-colors duration-150 underline">
          Didn&apos;t receive it? Resend email
        </Link>
      </div>
    </div>
  )
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; token?: string }>
}) {
  const params = await searchParams
  return (
    <Suspense>
      <VerifyEmailContent searchParams={params} />
    </Suspense>
  )
}
```

---

## TASK 9 — Build resend verification page + API route

### `app/api/resend-verification/route.ts`

```typescript
// app/api/resend-verification/route.ts
import crypto                         from 'crypto'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { sendVerificationEmail }       from '@/lib/email'

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email?.trim()) return Response.json({ error: 'Email is required.' }, { status: 400 })

    const supabase = createServerSupabaseClient()

    const { data: customer } = await supabase
      .from('customers')
      .select('id, name, email, email_verified')
      .eq('email', email.toLowerCase().trim())
      .single()

    // Always return 200 to avoid leaking whether email exists
    if (!customer || customer.email_verified) {
      return Response.json({ ok: true })
    }

    // Rate limit: check if a token was sent in the last 60 seconds
    const { data: recent } = await supabase
      .from('email_verification_tokens')
      .select('created_at')
      .eq('customer_id', customer.id)
      .is('used_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (recent) {
      const diff = Date.now() - new Date(recent.created_at).getTime()
      if (diff < 60_000) {
        return Response.json({ error: 'Please wait 60 seconds before requesting another email.' }, { status: 429 })
      }
    }

    const token     = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

    await supabase.from('email_verification_tokens').insert({
      customer_id: customer.id,
      token,
      expires_at:  expiresAt,
    })

    await sendVerificationEmail(customer.email, customer.name, token)

    return Response.json({ ok: true })
  } catch (err) {
    console.error('POST /api/resend-verification:', err)
    return Response.json({ error: 'Something went wrong.' }, { status: 500 })
  }
}
```

### `app/(public)/resend-verification/page.tsx`

```typescript
// app/(public)/resend-verification/page.tsx
'use client'

import { useState } from 'react'
import Link         from 'next/link'
import { Mail }     from 'lucide-react'

export default function ResendVerificationPage() {
  const [email,   setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [sent,    setSent]    = useState(false)
  const [error,   setError]   = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res  = await fetch('/api/resend-verification', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Failed to send.'); return }
      setSent(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-16">
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto mb-5">
          <Mail className="w-7 h-7 text-brand-gold" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-brand-navy mb-2">Resend verification email</h1>

        {sent ? (
          <>
            <p className="font-body text-sm text-gray-500 mb-6">If that email has an unverified account, we&apos;ve sent a new verification link. Please check your inbox.</p>
            <Link href="/login" className="font-body text-sm text-brand-navy hover:text-brand-gold transition-colors duration-150 underline">Back to sign in</Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="text-left">
              <label htmlFor="email" className="block font-body text-sm font-medium text-brand-navy mb-1.5">Email address</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow" />
            </div>
            {error && <p className="font-body text-xs text-status-error text-left" role="alert">{error}</p>}
            <button type="submit" disabled={loading} className="w-full px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
              {loading ? 'Sending…' : 'Send Verification Email'}
            </button>
            <Link href="/login" className="block font-body text-sm text-gray-400 hover:text-brand-navy transition-colors duration-150">Back to sign in</Link>
          </form>
        )}
      </div>
    </div>
  )
}
```

---

## TASK 10 — Build forgot password + reset password flow

### `app/api/forgot-password/route.ts`

```typescript
// app/api/forgot-password/route.ts
import crypto                         from 'crypto'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { sendPasswordResetEmail }      from '@/lib/email'

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email?.trim()) return Response.json({ error: 'Email is required.' }, { status: 400 })

    const supabase = createServerSupabaseClient()

    const { data: customer } = await supabase
      .from('customers')
      .select('id, name, email')
      .eq('email', email.toLowerCase().trim())
      .single()

    // Always return 200 — never reveal if email exists
    if (!customer) return Response.json({ ok: true })

    const token     = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString() // 1 hour

    await supabase.from('password_reset_tokens').insert({
      customer_id: customer.id,
      token,
      expires_at:  expiresAt,
    })

    await sendPasswordResetEmail(customer.email, customer.name, token)

    return Response.json({ ok: true })
  } catch (err) {
    console.error('POST /api/forgot-password:', err)
    return Response.json({ error: 'Something went wrong.' }, { status: 500 })
  }
}
```

### `app/api/reset-password/route.ts`

```typescript
// app/api/reset-password/route.ts
import bcrypt                         from 'bcryptjs'
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function POST(req: Request) {
  try {
    const { token, password } = await req.json()
    if (!token || !password) return Response.json({ error: 'Missing token or password.' }, { status: 400 })
    if (password.length < 8) return Response.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })

    const supabase = createServerSupabaseClient()

    const { data: record } = await supabase
      .from('password_reset_tokens')
      .select('*')
      .eq('token', token)
      .single()

    if (!record)                                   return Response.json({ error: 'Invalid reset link.'  }, { status: 400 })
    if (record.used_at)                            return Response.json({ error: 'Link already used.'   }, { status: 400 })
    if (new Date(record.expires_at) < new Date())  return Response.json({ error: 'Link has expired.'    }, { status: 400 })

    const password_hash = await bcrypt.hash(password, 12)

    await Promise.all([
      supabase.from('customers').update({ password_hash }).eq('id', record.customer_id),
      supabase.from('password_reset_tokens').update({ used_at: new Date().toISOString() }).eq('id', record.id),
    ])

    return Response.json({ ok: true })
  } catch (err) {
    console.error('POST /api/reset-password:', err)
    return Response.json({ error: 'Something went wrong.' }, { status: 500 })
  }
}
```

### `app/(public)/forgot-password/page.tsx`

```typescript
// app/(public)/forgot-password/page.tsx
'use client'

import { useState } from 'react'
import Link         from 'next/link'

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [sent,    setSent]    = useState(false)
  const [error,   setError]   = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res  = await fetch('/api/forgot-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Failed.'); return }
      setSent(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"

  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-16">
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
        <div className="text-center mb-8">
          <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight">Lawluxe Nails</Link>
          <p className="font-body text-sm text-gray-400 mt-1">Reset your password</p>
        </div>

        {sent ? (
          <div className="text-center">
            <p className="font-body text-sm text-gray-500 mb-6">If an account exists for <strong>{email}</strong>, a password reset link has been sent. The link expires in 1 hour.</p>
            <Link href="/login" className="font-body text-sm text-brand-navy hover:text-brand-gold transition-colors duration-150 underline">Back to sign in</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="font-body text-sm text-gray-500">Enter your email address and we&apos;ll send you a link to reset your password.</p>
            <div>
              <label htmlFor="email" className="block font-body text-sm font-medium text-brand-navy mb-1.5">Email address</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" className={inputClass} />
            </div>
            {error && <p className="font-body text-xs text-status-error" role="alert">{error}</p>}
            <button type="submit" disabled={loading} className="w-full px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
              {loading ? 'Sending…' : 'Send Reset Link'}
            </button>
            <div className="text-center">
              <Link href="/login" className="font-body text-sm text-gray-400 hover:text-brand-navy transition-colors duration-150">Back to sign in</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
```

### `app/(public)/reset-password/page.tsx`

```typescript
// app/(public)/reset-password/page.tsx
'use client'

import { useState, Suspense }   from 'react'
import { useSearchParams }       from 'next/navigation'
import { useRouter }             from 'next/navigation'
import Link                      from 'next/link'

function ResetPasswordForm() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const token        = searchParams.get('token') ?? ''

  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading,         setLoading]         = useState(false)
  const [error,           setError]           = useState('')
  const [success,         setSuccess]         = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) { setError('Passwords do not match.'); return }
    if (password.length < 8)          { setError('Password must be at least 8 characters.'); return }
    setLoading(true)
    try {
      const res  = await fetch('/api/reset-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Reset failed.'); return }
      setSuccess(true)
      setTimeout(() => router.push('/login'), 3000)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"

  if (!token) {
    return (
      <div className="text-center">
        <p className="font-body text-sm text-gray-500 mb-4">Invalid reset link. Please request a new one.</p>
        <Link href="/forgot-password" className="font-body text-sm text-brand-navy underline hover:text-brand-gold">Request new link</Link>
      </div>
    )
  }

  if (success) {
    return (
      <div className="text-center">
        <p className="font-body text-sm text-gray-500 mb-2">Your password has been reset successfully!</p>
        <p className="font-body text-xs text-gray-400">Redirecting to sign in…</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="password" className="block font-body text-sm font-medium text-brand-navy mb-1.5">New Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Min. 8 characters" className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirm" className="block font-body text-sm font-medium text-brand-navy mb-1.5">Confirm Password</label>
        <input id="confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required placeholder="Repeat your password" className={inputClass} />
      </div>
      {error && <p className="font-body text-xs text-status-error" role="alert">{error}</p>}
      <button type="submit" disabled={loading} className="w-full px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
        {loading ? 'Resetting…' : 'Reset Password'}
      </button>
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-16">
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
        <div className="text-center mb-8">
          <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight">Lawluxe Nails</Link>
          <p className="font-body text-sm text-gray-400 mt-1">Set a new password</p>
        </div>
        <Suspense fallback={<div className="h-32 flex items-center justify-center"><div className="w-5 h-5 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" /></div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  )
}
```

---

## TASK 11 — Update login page to show "Forgot password" link + verified banner

Open `app/(auth)/login/page.tsx`. In the `LoginForm` component, add:

1. A "Forgot password?" link below the password field
2. A green banner when `?verified=1` is in the URL

```typescript
// Add this banner alongside the existing ?registered=1 banner:
{searchParams.get('verified') === '1' && (
  <div className="mb-5 px-4 py-3 bg-green-50 border border-green-200 rounded-lg">
    <p className="font-body text-sm text-green-700">Email verified! You can now sign in.</p>
  </div>
)}

// Add this below the password input:
<div className="flex justify-end mt-1">
  <Link href="/forgot-password" className="font-body text-xs text-gray-400 hover:text-brand-navy transition-colors duration-150">
    Forgot password?
  </Link>
</div>
```

---

## TASK 12 — Build auth-aware Navbar

Update `components/layout/Navbar.tsx` to show an account dropdown when the customer is logged in.

The navbar uses `useSession()` from `next-auth/react`. Because it's inside `CustomerSessionProvider`, it will only ever see the customer session — never the admin session.

Add the account dropdown to the right-side actions area:

```typescript
// components/layout/Navbar.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import Link                             from 'next/link'
import { usePathname }                  from 'next/navigation'
import { ShoppingCart, Menu, X, ChevronDown, User, LogOut, BookOpen, Settings } from 'lucide-react'
import { useSession, signOut }          from 'next-auth/react'
import { useCartStore }                  from '@/store/cart'
import { cn }                           from '@/lib/utils'

// ... (keep existing primaryLinks, secondaryLinks, allLinks)

export default function Navbar() {
  const pathname    = usePathname()
  const itemCount   = useCartStore((s) => s.itemCount())
  const { data: session } = useSession()
  const customer    = session?.user

  const [scrolled,     setScrolled]     = useState(false)
  const [menuOpen,     setMenuOpen]     = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [accountOpen,  setAccountOpen]  = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const accountRef  = useRef<HTMLDivElement>(null)

  // ... (keep existing scroll, route change, click-outside effects)

  // Add click-outside for account dropdown
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  return (
    <>
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-40 bg-brand-cream/95 backdrop-blur-md border-b border-gray-200 transition-shadow duration-150',
        scrolled && 'shadow-sm',
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="font-display text-xl font-semibold text-brand-navy tracking-tight flex-shrink-0">
            Lawluxe Nails
          </Link>

          {/* Desktop nav — primary links + More dropdown (unchanged) */}
          {/* ... keep existing desktop nav ... */}

          {/* Right actions */}
          <div className="flex items-center gap-1 flex-shrink-0">

            {/* Cart */}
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

            {/* Account — shows when logged in as customer */}
            {customer ? (
              <div className="hidden lg:block relative" ref={accountRef}>
                <button
                  onClick={() => setAccountOpen((o) => !o)}
                  aria-expanded={accountOpen}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md font-body text-sm font-medium text-gray-500 hover:text-brand-navy hover:bg-gray-50 transition-colors duration-150"
                >
                  <div className="w-6 h-6 rounded-full bg-brand-navy flex items-center justify-center">
                    <span className="font-body text-[10px] font-medium text-brand-cream">
                      {customer.name?.charAt(0).toUpperCase() ?? 'C'}
                    </span>
                  </div>
                  <span className="max-w-[80px] truncate">{customer.name?.split(' ')[0]}</span>
                  <ChevronDown className={cn('w-3.5 h-3.5 transition-transform duration-150', accountOpen && 'rotate-180')} />
                </button>

                {accountOpen && (
                  <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-xl border border-gray-200 shadow-md py-1 z-50">
                    <div className="px-4 py-2.5 border-b border-gray-100">
                      <p className="font-body text-xs font-medium text-brand-navy truncate">{customer.name}</p>
                      <p className="font-body text-xs text-gray-400 truncate">{customer.email}</p>
                    </div>
                    <Link href="/account" onClick={() => setAccountOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 font-body text-sm text-gray-500 hover:text-brand-navy hover:bg-gray-50 transition-colors duration-150">
                      <User className="w-4 h-4" /> My Account
                    </Link>
                    <Link href="/account?tab=bookings" onClick={() => setAccountOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 font-body text-sm text-gray-500 hover:text-brand-navy hover:bg-gray-50 transition-colors duration-150">
                      <BookOpen className="w-4 h-4" /> My Bookings
                    </Link>
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="flex items-center gap-2.5 px-4 py-2.5 font-body text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors duration-150 w-full text-left"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-body text-sm font-medium text-gray-500 hover:text-brand-navy hover:bg-gray-50 transition-colors duration-150"
              >
                <User className="w-4 h-4" />
                Sign In
              </Link>
            )}

            {/* Book Now */}
            <Link
              href="/booking"
              className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-xs rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light"
            >
              Book Now
            </Link>

            {/* Mobile hamburger */}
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

      {/* Mobile drawer — add account links when logged in */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-brand-navy/60 lg:hidden" onClick={() => setMenuOpen(false)}>
          <div className="absolute top-16 left-0 right-0 bg-brand-cream border-b border-gray-200 px-6 py-4" onClick={(e) => e.stopPropagation()}>
            {/* All nav links */}
            <div className="space-y-1">
              {allLinks.map((link) => (
                <Link key={link.href} href={link.href} className={cn('block px-3 py-3 rounded-lg font-body text-base font-medium transition-colors duration-150', pathname === link.href ? 'bg-brand-navy text-brand-cream' : 'text-gray-600 hover:bg-gray-100')} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Account section */}
            <div className="mt-3 pt-3 border-t border-gray-200 space-y-1">
              {customer ? (
                <>
                  <div className="px-3 py-2">
                    <p className="font-body text-xs font-medium text-brand-navy">{customer.name}</p>
                    <p className="font-body text-xs text-gray-400">{customer.email}</p>
                  </div>
                  <Link href="/account" className="block px-3 py-3 rounded-lg font-body text-base font-medium text-gray-600 hover:bg-gray-100" onClick={() => setMenuOpen(false)}>My Account</Link>
                  <Link href="/account?tab=bookings" className="block px-3 py-3 rounded-lg font-body text-base font-medium text-gray-600 hover:bg-gray-100" onClick={() => setMenuOpen(false)}>My Bookings</Link>
                  <button onClick={() => { signOut({ callbackUrl: '/' }); setMenuOpen(false) }} className="block w-full text-left px-3 py-3 rounded-lg font-body text-base font-medium text-red-500 hover:bg-red-50">Sign Out</button>
                </>
              ) : (
                <Link href="/login" className="block px-3 py-3 rounded-lg font-body text-base font-medium text-gray-600 hover:bg-gray-100" onClick={() => setMenuOpen(false)}>Sign In</Link>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <Link href="/booking" className="block w-full text-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium" onClick={() => setMenuOpen(false)}>
                Book an Appointment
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

## TASK 13 — Build `app/api/account/route.ts`

```typescript
// app/api/account/route.ts
import bcrypt                         from 'bcryptjs'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }            from 'next-auth'
import { customerAuthOptions }         from '@/lib/auth-customer'

async function requireCustomer() {
  const session = await getServerSession(customerAuthOptions)
  if (!session) return null
  return (session.user as any)?.id as string | null
}

// PATCH — update profile
export async function PATCH(req: Request) {
  const customerId = await requireCustomer()
  if (!customerId) return Response.json({ error: 'Unauthorised' }, { status: 401 })

  const body    = await req.json()
  const updates: Record<string, any> = {}

  // Allow updating name
  if (body.name?.trim()) updates.name = body.name.trim()

  // Allow updating notification preference
  if (typeof body.notification_reminders === 'boolean') {
    updates.notification_reminders = body.notification_reminders
  }

  // Allow updating password
  if (body.current_password && body.new_password) {
    if (body.new_password.length < 8) {
      return Response.json({ error: 'New password must be at least 8 characters.' }, { status: 400 })
    }
    const supabase = createServerSupabaseClient()
    const { data: customer } = await supabase
      .from('customers').select('password_hash').eq('id', customerId).single()
    if (!customer) return Response.json({ error: 'Account not found.' }, { status: 404 })
    const ok = await bcrypt.compare(body.current_password, customer.password_hash)
    if (!ok) return Response.json({ error: 'Current password is incorrect.' }, { status: 400 })
    updates.password_hash = await bcrypt.hash(body.new_password, 12)
  }

  if (Object.keys(updates).length === 0) {
    return Response.json({ error: 'Nothing to update.' }, { status: 400 })
  }

  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from('customers').update(updates).eq('id', customerId)
  if (error) return Response.json({ error: error.message }, { status: 500 })

  return Response.json({ ok: true })
}

// DELETE — delete account
export async function DELETE() {
  const customerId = await requireCustomer()
  if (!customerId) return Response.json({ error: 'Unauthorised' }, { status: 401 })

  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from('customers').delete().eq('id', customerId)
  if (error) return Response.json({ error: error.message }, { status: 500 })

  return Response.json({ ok: true })
}
```

---

## TASK 14 — Build `/account` page

```typescript
// app/(public)/account/page.tsx
import { getServerSession }   from 'next-auth'
import { customerAuthOptions } from '@/lib/auth-customer'
import { redirect }            from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import AccountTabs             from '@/components/account/AccountTabs'
import type { Metadata }       from 'next'

export const metadata: Metadata = {
  title: 'My Account — Lawluxe Nails',
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const session = await getServerSession(customerAuthOptions)
  if (!session) redirect('/login?next=/account')

  const params     = await searchParams
  const activeTab  = params.tab ?? 'profile'
  const customerId = (session.user as any)?.id as string

  const supabase = createServerSupabaseClient()

  const [{ data: customer }, { data: bookings }] = await Promise.all([
    supabase.from('customers').select('*').eq('id', customerId).single(),
    supabase
      .from('bookings')
      .select('*, slots(date, start_time, end_time)')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false }),
  ])

  return (
    <div className="min-h-screen bg-brand-cream">
      <div className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">My Account</p>
          <h1 className="font-display text-3xl font-semibold text-brand-navy">
            Welcome back, {customer?.name?.split(' ')[0] ?? 'there'}
          </h1>
          <p className="font-body text-sm text-gray-400 mt-1">{session.user?.email}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <AccountTabs
          activeTab={activeTab}
          customer={customer}
          bookings={bookings ?? []}
        />
      </div>
    </div>
  )
}
```

---

## TASK 15 — Build `components/account/AccountTabs.tsx`

```typescript
// components/account/AccountTabs.tsx
'use client'

import { useState }    from 'react'
import { useRouter }   from 'next/navigation'
import { signOut }     from 'next-auth/react'
import StatusBadge     from '@/components/admin/StatusBadge'
import { cn }          from '@/lib/utils'

const TABS = [
  { id: 'profile',       label: 'Profile'       },
  { id: 'bookings',      label: 'My Bookings'   },
  { id: 'notifications', label: 'Notifications' },
]

function formatDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-NG', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })
}

function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

export default function AccountTabs({
  activeTab,
  customer,
  bookings,
}: {
  activeTab: string
  customer:  any
  bookings:  any[]
}) {
  const router = useRouter()
  const [tab,  setTab]  = useState(activeTab)

  // Profile form state
  const [name,            setName]            = useState(customer?.name ?? '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword,     setNewPassword]     = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving,          setSaving]          = useState(false)
  const [profileMsg,      setProfileMsg]      = useState('')
  const [profileError,    setProfileError]    = useState('')

  // Notifications state
  const [reminders, setReminders] = useState<boolean>(customer?.notification_reminders ?? true)
  const [savingNotif, setSavingNotif] = useState(false)

  // Delete account state
  const [showDelete, setShowDelete] = useState(false)
  const [deleting,   setDeleting]   = useState(false)

  async function saveProfile() {
    setSaving(true)
    setProfileMsg('')
    setProfileError('')
    try {
      const body: Record<string, any> = {}
      if (name.trim() !== customer?.name) body.name = name.trim()
      if (newPassword) {
        if (newPassword !== confirmPassword) { setProfileError('New passwords do not match.'); return }
        if (newPassword.length < 8)          { setProfileError('New password must be at least 8 characters.'); return }
        body.current_password = currentPassword
        body.new_password     = newPassword
      }
      const res = await fetch('/api/account', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) { setProfileError(data.error ?? 'Save failed.'); return }
      setProfileMsg('Changes saved successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      router.refresh()
    } catch {
      setProfileError('Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  async function saveNotifications() {
    setSavingNotif(true)
    await fetch('/api/account', {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ notification_reminders: reminders }),
    })
    setSavingNotif(false)
  }

  async function deleteAccount() {
    setDeleting(true)
    await fetch('/api/account', { method: 'DELETE' })
    await signOut({ callbackUrl: '/' })
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"
  const labelClass = "block font-body text-sm font-medium text-brand-navy mb-1.5"

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 mb-8 bg-white rounded-xl p-1 border border-gray-100 shadow-sm w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'px-4 py-2 rounded-lg font-body text-sm font-medium transition-colors duration-150',
              tab === t.id
                ? 'bg-brand-navy text-brand-cream'
                : 'text-gray-500 hover:text-brand-navy',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {tab === 'profile' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h2 className="font-display text-lg font-medium text-brand-navy">Personal Information</h2>
            <div>
              <label htmlFor="name" className={labelClass}>Full Name</label>
              <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Email Address</label>
              <p className="font-body text-sm text-gray-500 py-3">{customer?.email} <span className="text-xs text-green-600 ml-2">✓ Verified</span></p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h2 className="font-display text-lg font-medium text-brand-navy">Change Password</h2>
            <div>
              <label htmlFor="current-pw" className={labelClass}>Current Password</label>
              <input id="current-pw" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" className={inputClass} />
            </div>
            <div>
              <label htmlFor="new-pw" className={labelClass}>New Password</label>
              <input id="new-pw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min. 8 characters" className={inputClass} />
            </div>
            <div>
              <label htmlFor="confirm-pw" className={labelClass}>Confirm New Password</label>
              <input id="confirm-pw" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat new password" className={inputClass} />
            </div>
          </div>

          {profileMsg   && <p className="font-body text-sm text-green-600" role="status">{profileMsg}</p>}
          {profileError && <p className="font-body text-sm text-status-error" role="alert">{profileError}</p>}

          <button onClick={saveProfile} disabled={saving} className="px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
            {saving ? 'Saving…' : 'Save Changes'}
          </button>

          {/* Danger zone */}
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
            <h2 className="font-display text-lg font-medium text-red-700 mb-2">Danger Zone</h2>
            <p className="font-body text-sm text-red-600 mb-4">Deleting your account is permanent and cannot be undone.</p>
            {!showDelete ? (
              <button onClick={() => setShowDelete(true)} className="px-4 py-2 rounded-md border border-red-300 text-red-600 font-body text-sm hover:bg-red-100 transition-colors duration-150">
                Delete My Account
              </button>
            ) : (
              <div className="space-y-3">
                <p className="font-body text-sm font-medium text-red-700">Are you absolutely sure? This will delete all your data.</p>
                <div className="flex gap-3">
                  <button onClick={deleteAccount} disabled={deleting} className="px-4 py-2 rounded-md bg-red-600 text-white font-body text-sm hover:bg-red-700 transition-colors duration-150 disabled:opacity-40">
                    {deleting ? 'Deleting…' : 'Yes, Delete My Account'}
                  </button>
                  <button onClick={() => setShowDelete(false)} className="px-4 py-2 rounded-md border border-gray-200 text-gray-500 font-body text-sm hover:bg-gray-50">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bookings tab */}
      {tab === 'bookings' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
              <p className="font-display text-xl text-brand-navy mb-2">No bookings yet</p>
              <p className="font-body text-sm text-gray-400 mb-6">Your booking history will appear here.</p>
              <a href="/booking" className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150">
                Book an Appointment
              </a>
            </div>
          ) : (
            bookings.map((b: any) => (
              <div key={b.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <p className="font-display text-base font-medium text-brand-navy">{b.service_type?.replace('_', ' ')}</p>
                    <p className="font-body text-xs text-gray-400 mt-0.5">Ref: {b.booking_reference}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                {b.slots && (
                  <p className="font-body text-sm text-gray-500 mt-3">
                    {formatDate(b.slots.date)} at {formatTime(b.slots.start_time)}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Notifications tab */}
      {tab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
          <h2 className="font-display text-lg font-medium text-brand-navy">Notification Preferences</h2>
          <div className="flex items-center justify-between py-4 border-b border-gray-100">
            <div>
              <p className="font-body text-sm font-medium text-brand-navy">Booking Reminders</p>
              <p className="font-body text-xs text-gray-400 mt-0.5">Receive an email reminder 24 hours before your appointment</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={reminders} onChange={(e) => setReminders(e.target.checked)} className="sr-only peer" />
              <div className="w-10 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-navy" />
            </label>
          </div>
          <button onClick={saveNotifications} disabled={savingNotif} className="px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
            {savingNotif ? 'Saving…' : 'Save Preferences'}
          </button>
        </div>
      )}
    </div>
  )
}
```

---

## TASK 16 — Update login page to show verified banner

Open `app/(auth)/login/page.tsx`. In `LoginForm`, add `?verified=1` banner handling:

```typescript
// Add alongside the ?registered=1 check:
{searchParams.get('verified') === '1' && (
  <div className="mb-5 px-4 py-3 bg-green-50 border border-green-200 rounded-lg">
    <p className="font-body text-sm text-green-700">
      ✓ Email verified! You can now sign in.
    </p>
  </div>
)}

// Also add "Forgot password?" below the password input field:
<div className="flex justify-end -mt-1 mb-1">
  <Link href="/forgot-password" className="font-body text-xs text-gray-400 hover:text-brand-navy transition-colors duration-150">
    Forgot password?
  </Link>
</div>
```

---

## TASK 17 — Send booking confirmation email

Open `app/api/bookings/route.ts`. After a successful booking insert, send the confirmation email:

```typescript
// Add at the top:
import { sendBookingConfirmation } from '@/lib/email'

// After the booking is successfully inserted and before returning the response:
// Fetch customer email for the confirmation
const supabase2  = createServerSupabaseClient()
const { data: cust } = await supabase2
  .from('customers').select('email, name').eq('id', customerId).single()

if (cust) {
  // Format date and time for the email
  const { data: slot } = await supabase2
    .from('slots').select('date, start_time').eq('id', slot_id).single()

  if (slot) {
    const bookingDate = new Date(slot.date + 'T00:00:00')
      .toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    const [h, m]  = slot.start_time.split(':').map(Number)
    const bookingTime = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`

    // Fire and forget — don't block the response
    sendBookingConfirmation(cust.email, cust.name, {
      reference: bookingReference,
      service:   service_type.replace('_', ' '),
      date:      bookingDate,
      time:      bookingTime,
    }).catch(console.error)
  }
}
```

---

## TASK 18 — TypeScript check and build

```bash
pnpm tsc --noEmit
```

Fix all errors. Common issues:
- `Resend` import — verify `resend` package is installed
- `customer` type on session — cast with `(session.user as any)`
- Missing `Suspense` on pages using `useSearchParams`
- `searchParams` not `await`ed on server page components

```bash
pnpm run build
```

Fix any build errors. Then:

```bash
git add .
git commit -m "feat: Phase 5 — email verification, forgot password, account page, auth-aware navbar"
git push origin main
```

---

## PHASE 5 VERIFICATION CHECKLIST

### Email Verification
- [ ] Register a new account → "Check your email" screen shown (no auto-login)
- [ ] Verification email arrives in inbox with branded template
- [ ] Clicking link → redirected to `/login?verified=1` with green banner
- [ ] Invalid/expired token → shows error with resend option
- [ ] Unverified customer cannot log in (shows error)
- [ ] Resend verification page works — sends a new email

### Forgot / Reset Password
- [ ] `/forgot-password` — enter email → success message shown (even if email not found)
- [ ] Reset email arrives with branded template
- [ ] Clicking reset link → `/reset-password?token=...` shows form
- [ ] Submit new password → success → redirected to login after 3 seconds
- [ ] Invalid/expired token → shows error message
- [ ] Old token cannot be reused after reset

### Auth-Aware Navbar (customer)
- [ ] Guest: navbar shows "Sign In" link + "Book Now"
- [ ] Logged in: navbar shows customer first name + account dropdown
- [ ] Account dropdown: My Account, My Bookings, Sign Out
- [ ] Sign Out from navbar works → redirects to homepage
- [ ] Mobile drawer shows account links when logged in

### Account Page (`/account`)
- [ ] Redirects to `/login?next=/account` when not logged in
- [ ] Profile tab: name field, email (read-only), change password form
- [ ] Saving name → refreshes, new name shown in navbar
- [ ] Changing password: wrong current password → error
- [ ] Bookings tab: shows all past bookings with reference, service, date, status
- [ ] Notifications tab: toggle reminder preference, save works
- [ ] Delete account: confirmation required, deletes account + signs out

### Booking Confirmation Email
- [ ] Complete a booking → confirmation email arrives
- [ ] Email shows correct reference, service, date, time, WhatsApp link

### Auth Separation (verify still working after Phase 5)
- [ ] Admin login does NOT appear as logged in on public site
- [ ] Customer login does NOT grant access to `/admin`
- [ ] `pnpm tsc --noEmit` — zero errors
- [ ] `pnpm run build` — zero errors
- [ ] Vercel deploys successfully