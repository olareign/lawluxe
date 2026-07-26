# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@.agents/

---

## Project

**Lawluxe Nails** — a premium nail care e-commerce and booking platform for a Nigerian beauty business. Single Next.js 15 (App Router) application with an embedded admin dashboard and public storefront.

**Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS 3, Supabase (PostgreSQL via service role), NextAuth v4, Cloudinary (images), Resend + React Email (transactional email), Zustand (cart), `bcryptjs`, `react-hook-form` + Zod.

---

## Commands

```bash
pnpm dev          # Start dev server on :3000
pnpm build        # Production build
pnpm lint         # ESLint (next/core-web-vitals + next/typescript)
pnpm test         # Vitest (watch)
pnpm test:run     # Vitest (single run) — what CI runs

# Run a one-off script (e.g. seeding, schema checks)
npx tsx scripts/<script-name>.ts
```

Tests live in `__tests__/` (jsdom + Testing Library). CI (`.github/workflows/ci.yml`)
runs lint, tests, and build on every push to `main` and every PR.

---

## Architecture

### Route Groups

| Path | Purpose |
|---|---|
| `app/(public)/` | Public storefront (home, shop, booking, gallery, etc.) |
| `app/(auth)/` | Customer login/register pages |
| `app/admin/` | Admin dashboard (protected by admin session) |
| `app/api/` | All API route handlers |

### Dual Authentication System

Two completely separate NextAuth instances share no session state:

| | Customer | Admin |
|---|---|---|
| Config | `lib/auth-customer.ts` | `lib/auth-admin.ts` |
| DB table | `customers` | `admin_users` |
| Cookie name | `lawluxe-customer-session` | `lawluxe-admin-session` |
| Secret env | `NEXTAUTH_SECRET_CUSTOMER` | `NEXTAUTH_SECRET_ADMIN` |
| Route handler | `app/api/auth/customer/[...nextauth]/` | `app/api/auth/admin/[...nextauth]/` |
| Sign-in page | `/login` | `/admin/login` |

`lib/auth.ts` re-exports `customerAuthOptions as authOptions` for backwards compatibility — new code should import from `lib/auth-customer.ts` or `lib/auth-admin.ts` directly.

Middleware (`middleware.ts`) enforces these guards:
- `/admin/**` → requires admin JWT with `role === 'admin'`
- `/booking/**`, `/account/**` → requires customer JWT

### Supabase Access Pattern

Writes and all sensitive reads go through the **service role key** (`createServerSupabaseClient` in `lib/supabase-server.ts`). Authorization is enforced at the API route handler level. Never call `createServerSupabaseClient` from a client component.

`lib/supabase.ts` (anon key) is used **only for public catalog reads in server components** — it must not be imported by a client component, since the anon key reaches the browser. All mutations go through an API route.

RLS is not yet enabled. A reviewed migration is drafted at
`docs/migrations/2026-07-26-enable-rls.sql` but has **not been applied** — until
it is, the anon key can read any table it can name.

### API Route Pattern

```
GET/POST /api/<resource>/route.ts       → collection
GET/PUT/DELETE /api/<resource>/[id]/route.ts → single item
```

Admin-only routes check `adminAuthOptions`; some routes (e.g. `GET /api/bookings`) check both admin and customer sessions and filter results accordingly.

### Cart

Client-side only, managed by Zustand with `persist` middleware. Stored in `localStorage` under key `lawluxe-cart`. Accessed via `useCartStore` from `store/cart.ts`. Cart items contain a snapshot of `Product` + `selectedOptions` + computed `unitPrice`.

### Images

Stored as full Cloudinary URLs (`cloudinary_url` column) in the DB — not just `public_id`. Uploads go through `POST /api/upload` which uses `getSignedUploadParams()` from `lib/cloudinary.ts` to generate a signed upload to the `lawluxe_products` Cloudinary preset. Never upload directly from the browser without going through this route.

### Email

`lib/email.ts` sends via Resend. Templates live in `lib/templates/` as React Email components and are exported from `lib/templates/index.ts`. Available types are defined in the `emailType` const in `types/index.ts` (`WELCOME`, `VERIFY_EMAIL`, `PASSWORD_RESET`, `BOOKING_CONFIRMATION`, `ORDER_CONFIRMATION`). Adding a template means updating both `emailType` and the switch in `lib/email-template.tsx`.

### Money

All prices are stored and displayed in **naira, not kobo**. `formatPrice()` in `lib/utils.ts` formats the raw integer directly — do not multiply or divide by 100.

### Input validation

Admin-managed API routes validate request bodies with the shared Zod schemas in `lib/validation.ts` via `parseBody(req, schema)`. Zod strips unknown keys, which is what prevents mass assignment — never pass a raw `await req.json()` into `.insert()` or `.update()`.

### Caching

Public content pages set `export const revalidate = 300` (ISR). Without it they prerender at build time and admin edits never reach the live site. `/shop` and `/shop/[slug]` are dynamic because `/shop` reads `searchParams`.

### Shared Types

All shared types live in `types/index.ts`. The `types/next-auth.d.ts` file extends the NextAuth `Session` interface to include `id` and `role` on `session.user`.

---

## Design System

Brand tokens (defined in `tailwind.config.ts`):
- **Navy** `#1A1A2E` / **Navy Light** `#252540` — primary backgrounds, text, buttons
- **Gold** `#C9A96E` / **Gold Dark** `#A8843E` — accents, prices
- **Cream** `#FAF8F5` / **Cream Dark** `#F0EDE8` — page backgrounds

Fonts: `font-display` (Playfair Display, serif) for headings, `font-body` (DM Sans) for body text. Custom shadows: `shadow-sm`, `shadow-md`, `shadow-hover`, `shadow-gold-glow`. Custom animations: `animate-shimmer` (skeleton loading), `animate-fade-in-up`.

UI primitives in `components/ui/`: `Button`, `Input`, `Modal`, `Badge`, `Spinner`, `AuthAlert`, `PasswordInput`, `PasswordStrengthBar`.

---

## Key Files

| File | Purpose |
|---|---|
| `middleware.ts` | Route protection for `/admin` and customer-only paths |
| `lib/auth-customer.ts` | NextAuth config for customers |
| `lib/auth-admin.ts` | NextAuth config for admins |
| `lib/supabase-server.ts` | Service-role Supabase client (server-only) |
| `lib/supabase.ts` | Anon-key Supabase client (unused in most routes) |
| `lib/cloudinary.ts` | Cloudinary config + signed upload params |
| `lib/email.ts` | Resend email sender |
| `lib/whatsapp.ts` | WhatsApp order notification helper |
| `store/cart.ts` | Zustand cart store |
| `types/index.ts` | All shared TypeScript types |
| `scripts/` | One-off admin scripts (run with `npx tsx`) |
| `docs/PRD.md` | Full product requirements — source of truth for business logic |
| `docs/IMPLEMENTATION_PLAN.md` | Phase-by-phase build plan |
| `docs/UI_DESIGN_SYSTEM.md` | Component and style guidelines |

---

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY          # Server-only, never NEXT_PUBLIC_*
NEXTAUTH_SECRET                    # Fallback for both auth systems
NEXTAUTH_SECRET_CUSTOMER
NEXTAUTH_SECRET_ADMIN
NEXTAUTH_URL
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET              # Server-only
RESEND_API_KEY                     # Server-only
```
