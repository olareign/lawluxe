# Lawluxe Nails — Product Requirements Document
**Version 5.0 — Includes Phase 5: Customer Account + Email Verification**

---

## 1. Business Overview

**Business name:** Lawluxe Nails
**WhatsApp:** +2347042505062
**Location:** Nigeria
**Positioning:** Premium luxury nail care and custom nail art brand

### Business Goals
1. Increase product sales through an online shop
2. Allow customers to book appointments without manual back-and-forth
3. Give the business owner a central admin panel to manage everything
4. Build brand credibility through a polished digital presence
5. Build customer loyalty through personalised accounts and booking reminders

---

## 2. Products and Services

### Products (Shop)
All products are **custom-made after order**. Prices vary by customisation.

| Category | Description |
|---|---|
| Press-On Nails | Custom-sized, shaped, and designed press-on sets |
| Nail Kits | DIY nail kits with tools, polish, and accessories |
| Custom Designs | Bespoke nail art sets designed to customer specification |

### Services (Booking — in-person only)
Manicure · Pedicure · Wig Revamp · Wigging

---

## 3. Target Audience
- Nigerian women locally (primary), diaspora internationally (secondary)
- Age 18–40, style-conscious, social-media-savvy
- Willing to pay premium prices for premium quality

---

## 4. Brand Identity

| Token | Hex | Usage |
|---|---|---|
| Navy | `#1A1A2E` | Primary bg, text, buttons |
| Gold | `#C9A96E` | Accents, prices, overlines |
| Cream | `#FAF8F5` | Page backgrounds |
| White | `#FFFFFF` | Cards, inputs |

**Typography:** Playfair Display (display) · DM Sans (body)

---

## 5. Authentication & Access Rules — TWO SEPARATE SYSTEMS

### KEY ARCHITECTURAL DECISION
Admin auth and customer auth are **completely separate NextAuth instances** with separate cookies, separate secrets, and separate API routes. They never share a session.

| System | Route | Cookie | Table |
|---|---|---|---|
| Customer auth | `/api/auth/customer/[...nextauth]` | `lawluxe-customer-session` | `customers` |
| Admin auth | `/api/auth/admin/[...nextauth]` | `lawluxe-admin-session` | `admin_users` |

### Access Rules

| Action | Auth Required |
|---|---|
| Browse any public page | ❌ No |
| Browse shop, view products | ❌ No |
| Add to cart, send WhatsApp order | ❌ No |
| **Book an appointment** | ✅ Customer account (verified email) |
| **View booking history** | ✅ Customer account |
| **Update profile** | ✅ Customer account |
| Access admin dashboard | ✅ Admin account only |

### Customer Auth Flow
- Guest browsing: full access to all public pages and cart
- Registration: name, email, password → **email verification sent via Resend**
- Unverified customers cannot log in
- After email verification → can log in → booking access granted
- Login redirects back to `?next=` param
- Customer session scoped to public site only — invisible to admin

### Admin Auth Flow
- Admin logs in at `/admin/login` using admin credentials
- Session scoped to `/admin` path only — invisible to public site
- Admin session cannot be used to book appointments
- Customer sessions cannot access admin dashboard

---

## 6. Navigation Structure

### Desktop Navbar (Public)
```
[Lawluxe Nails]  Shop · Services · Pricing · Gallery · More▾  [Cart] [Account▾ or Sign In] [Book Now]
```

**When logged in as customer:** Account dropdown shows name, "My Bookings", "Profile Settings", "Sign Out"
**When guest:** Shows "Sign In" link

**More dropdown:** Reviews · FAQ · Location · About

### Mobile Drawer
All nav links + Account section + "Book an Appointment" button at bottom.

### Footer — 4 columns
Same as v4.0.

---

## 7. Customer Pages — Complete List

*(All pages from v4.0 remain. New pages added below.)*

### 7.1–7.14 — All existing pages (unchanged from v4.0)

### 7.15 Email Verification (`/verify-email`) ← NEW
- Shown after registration: "Check your email"
- User clicks link in email → token validated → account marked verified
- On success: redirect to `/login?verified=1`
- On invalid/expired token: show error with resend option

### 7.16 Account / Profile (`/account`) ← NEW — Login Required
- **Profile tab:** Update name, update email (re-verification required), update password
- **My Bookings tab:** List of all past and upcoming bookings with status badges
- **Notifications tab:** Toggle email reminders for upcoming appointments (24h before)
- **Danger zone:** Delete account (with confirmation)

### 7.17 Verify Email Resend (`/resend-verification`) ← NEW
- Simple form: enter email address
- Sends a new verification email if account exists and is unverified
- Rate-limited: one email per 60 seconds

---

## 8. Admin Pages — Complete List (unchanged from v4.0)

All 12 admin pages from v4.0 remain. No new admin pages in Phase 5.

---

## 9. Email System (Resend)

All transactional emails sent via **Resend** (`resend.com`).

| Email | Trigger | Template |
|---|---|---|
| Email verification | Customer registration | Branded HTML with verification link |
| Booking confirmation | Booking created | Booking reference, service, date/time |
| Booking reminder | 24h before appointment (cron) | Service, date/time, location, WhatsApp link |
| Password reset | "Forgot password" request | Reset link (60 min expiry) |

### Email template style
- Background: `#FAF8F5` (brand cream)
- Heading font: Georgia (web-safe serif, matches Playfair display feel)
- Body font: Arial (web-safe sans-serif)
- Accent colour: `#C9A96E` (brand gold)
- CTA button: `#1A1A2E` (brand navy) with cream text

---

## 10. Database Schema — Complete (17 tables)

*(All 14 tables from v4.0 remain. 3 new tables added.)*

```sql
-- ─── v4.0 tables (unchanged) ────────────────────────────────────────────────
-- customers, products, customisation_options, orders, slots, bookings,
-- gallery_images, specialists, testimonials, admin_users,
-- services, faqs, service_prices, location_settings

-- ─── Phase 5 additions ──────────────────────────────────────────────────────

-- Email verification tokens
create table email_verification_tokens (
  id         uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  token       text unique not null,
  expires_at  timestamptz not null,
  used_at     timestamptz,
  created_at  timestamptz default now()
);

-- Password reset tokens
create table password_reset_tokens (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  token       text unique not null,
  expires_at  timestamptz not null,
  used_at     timestamptz,
  created_at  timestamptz default now()
);

-- customers table: add email_verified column
alter table customers
  add column if not exists email_verified boolean default false,
  add column if not exists email_verified_at timestamptz,
  add column if not exists notification_reminders boolean default true;
```

---

## 11. Fallback Image Strategy (unchanged from v4.0)

All fallback images in `lib/images.ts` using Unsplash URLs.

---

## 12. Tech Stack

| Layer | Choice | Version |
|---|---|---|
| Framework | Next.js | **15.x** |
| Language | TypeScript | latest |
| Styling | Tailwind CSS | **3.4.x** |
| Database | Supabase | latest |
| Auth (customer) | NextAuth.js | **4.x** — separate instance |
| Auth (admin) | NextAuth.js | **4.x** — separate instance |
| Email | **Resend** | latest ← NEW |
| Images | Cloudinary | latest |
| Lightbox | yet-another-react-lightbox | latest |
| Cart State | Zustand | latest |
| Icons | Lucide React | latest |
| Package Manager | pnpm | latest |
| Deployment | Vercel | — |

---

## 13. Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# NextAuth — TWO SEPARATE SECRETS
NEXTAUTH_SECRET_CUSTOMER=        ← customer auth secret
NEXTAUTH_SECRET_ADMIN=           ← admin auth secret
NEXTAUTH_SECRET=                 ← fallback (same as customer)
NEXTAUTH_URL=http://localhost:3000

# Resend (email) ← NEW
RESEND_API_KEY=
RESEND_FROM_EMAIL=noreply@lawluxenails.com

# WhatsApp
NEXT_PUBLIC_WHATSAPP_NUMBER=2347042505062
```