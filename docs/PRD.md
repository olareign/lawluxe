# Lawluxe Nails — Product Requirements Document
**Version 3.0 — Fresh Start**

---

## 1. Business Overview

**Business name:** Lawluxe Nails
**WhatsApp:** +2347042505062
**Location:** Nigeria
**Market:** Nigerian customers + international diaspora
**Positioning:** Premium luxury nail care and custom nail art brand

### Problem Being Solved
The business has low online visibility. All orders and bookings happen manually through WhatsApp, which limits reach, makes management chaotic, and creates a poor customer experience. The goal is a professional web presence that increases sales, centralises operations, and positions Lawluxe as a luxury nail studio.

### Business Goals
1. Increase product sales through an online shop
2. Allow customers to book appointments without manual back-and-forth
3. Give the business owner a central admin panel to manage everything
4. Build brand credibility through a polished digital presence

---

## 2. Products and Services

### Products (Shop)
All nail products are **custom-made after order** — nothing is pre-made. Prices vary based on customisations the customer selects.

| Category | Description |
|---|---|
| Press-On Nails | Custom-sized, shaped, and designed press-on sets |
| Nail Kits | DIY nail kits with tools, polish, and accessories |
| Custom Designs | Bespoke nail art sets designed to customer specification |

### Services (Booking — in-person only)

| Service |
|---|
| Manicure |
| Pedicure |
| Wig Revamp |
| Wigging |

---

## 3. Target Audience

- Nigerian women locally (primary), diaspora internationally (secondary)
- Age 18–40, style-conscious, social-media-savvy
- Willing to pay premium prices for premium quality

---

## 4. Brand Identity

**Positioning:** Luxury. Every design decision reinforces premium quality.

### Colours
| Token | Hex | Usage |
|---|---|---|
| Navy | `#1A1A2E` | Primary bg, text, buttons |
| Gold | `#C9A96E` | Accents, prices, overlines |
| Cream | `#FAF8F5` | Page backgrounds |
| White | `#FFFFFF` | Cards, inputs |

### Typography
- **Display / Headings:** Playfair Display (Google Fonts, serif)
- **Body / UI:** DM Sans (Google Fonts, sans-serif)

---

## 5. Authentication & Access Rules

**KEY DECISION:** No login required to shop or order. Login only required to book.

| Action | Auth Required |
|---|---|
| Browse homepage, gallery, about | ❌ No |
| Browse shop, view products | ❌ No |
| Add to cart, send WhatsApp order | ❌ No |
| **Book an appointment** | ✅ **Yes — customer account** |
| Access admin dashboard | ✅ Yes — admin account only |

### Customer Auth Flow
- Guest browsing: full access to shop and cart
- Booking attempt without login → redirect to `/login?next=/booking`
- After login → redirect back to `/booking`
- Registration: name, email, password
- No social login required

### Admin Auth Flow
- Separate admin accounts in `admin_users` table
- Admin logs in at `/admin/login`
- Protected by NextAuth credentials provider + middleware on `/admin/*`
- Completely separate from customer sessions

---

## 6. Customer Pages

### 6.1 Homepage (`/`)
Sections in scroll order:
1. Hero — two-column: text/CTAs left, image right
2. Features Strip — dark navy, 3 features
3. About / Brand Story — collage image + text
4. Services — 4 static service cards
5. Price Guide — two-column table (Manicure + Pedicure)
6. Featured Products — up to 4 from DB (hidden if empty)
7. Gallery Teaser — 2×2 image grid (skeleton if empty)
8. Specialists — grid of cards (hidden if empty)
9. Testimonials — grid of cards (hidden if empty)

### 6.2 Shop (`/shop`)
- Product grid with category filter: All / Press-On / Kits / Custom
- Square product cards: image, name, price, badge

### 6.3 Product Detail (`/shop/[slug]`)
- Image gallery (main + thumbnails)
- Customisation picker: options update price dynamically
- "Add to Cart" — no login required

### 6.4 Cart (`/cart`)
- Line items: image, name, options, qty controls, remove, price
- Order summary: subtotal, customer name field, phone field
- "Send Order via WhatsApp" button:
  1. Validates name + phone (required)
  2. Saves order to Supabase (`status: pending`, order number `LLN-XXXXX`)
  3. Opens `wa.me/2347042505062` with pre-filled message
  4. Clears cart

### 6.5 Booking (`/booking`) — LOGIN REQUIRED
- Redirect to `/login?next=/booking` if not authenticated
- Step 1: Choose service (manicure / pedicure / wig revamp / wigging)
- Step 2: Date tabs → time slot grid (available slots from DB)
- Step 3: Name, phone, optional notes
- Submit: creates booking in `bookings` table, marks slot unavailable
- Shows confirmation with booking reference `LLX-XXXXX`

### 6.6 Gallery (`/gallery`)
- Masonry grid, all watermarked gallery images
- Hover: dark overlay + view icon
- Click: lightbox
- Bottom CTA: "Love what you see? Book Now"

### 6.7 About (`/about`)
- Brand story, mission, values
- Specialists grid
- CTAs to book or shop

### 6.8 Login (`/login`)
- Email + password
- "Don't have an account? Register" link
- Redirects to `?next` param after login (defaults to `/`)

### 6.9 Register (`/register`)
- Name, email, password, confirm password
- On success → redirect to `/booking` or `next` param

---

## 7. Admin Pages (`/admin/*`)

All require admin session. Protected by middleware.

| Page | Path | What it does |
|---|---|---|
| Dashboard | `/admin` | Stats: orders, bookings, products |
| Products | `/admin/products` | CRUD products + image upload |
| Orders | `/admin/orders` | View + manage WhatsApp orders |
| Schedule | `/admin/schedule` | Create + manage appointment slots |
| Bookings | `/admin/bookings` | View + manage customer bookings |
| Pricing | `/admin/pricing` | Edit prices shown on homepage |
| Gallery | `/admin/gallery` | Upload + manage gallery images |
| Specialists | `/admin/specialists` | Add + edit specialist profiles |
| Testimonials | `/admin/testimonials` | Add + show/hide testimonials |

---

## 8. WhatsApp Order Message Format

```
Hello Lawluxe Nails! 💅

I'd like to place an order:

• 1x Classic Press-On Set
  → Shape: Almond | Length: Medium | Colour: Nude

• 1x Nail Kit Starter
  → Size: Standard

Subtotal: ₦25,000

Customer Name: Amara Johnson
Phone: +2348012345678

Order ID: LLN-00001
```

---

## 9. Database Schema

```sql
-- Customer accounts (for booking only)
create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  password_hash text not null,
  created_at timestamptz default now()
);

-- Products
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  category text not null check (category in ('press-on','kit','custom','service')),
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
  option_type text not null check (option_type in ('size','shape','colour','length')),
  label text not null,
  price_modifier numeric(10,2) default 0
);

-- WhatsApp orders (no login required)
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  customer_phone text not null,
  items jsonb not null default '[]',
  total_price numeric(10,2) not null default 0,
  status text default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  notes text,
  created_at timestamptz default now()
);

-- Appointment slots
create table slots (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time not null,
  is_available boolean default true,
  service_type text,
  created_at timestamptz default now()
);

-- Bookings (login required)
create table bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text unique not null,
  customer_id uuid references customers(id),
  customer_name text not null,
  customer_phone text not null,
  service_type text not null check (service_type in ('manicure','pedicure','wig_revamp','wigging')),
  slot_id uuid references slots(id),
  status text default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  notes text,
  created_at timestamptz default now()
);

-- Gallery images
create table gallery_images (
  id uuid primary key default gen_random_uuid(),
  cloudinary_url text not null,
  cloudinary_public_id text,
  caption text,
  display_order integer default 0,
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
  password_hash text not null,
  created_at timestamptz default now()
);
```

---

## 10. Tech Stack

| Layer | Choice | Version |
|---|---|---|
| Framework | Next.js | **15.x** (NOT 16.x) |
| Language | TypeScript | latest |
| Styling | Tailwind CSS | **3.4.x** (NOT v4) |
| Database | Supabase | latest client |
| Auth | NextAuth.js | **4.x** (NOT v5) |
| Images | Cloudinary | latest SDK |
| Cart State | Zustand | latest |
| Icons | Lucide React | latest |
| Package Manager | pnpm | latest |
| Deployment | Vercel | — |

---

## 11. Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000

NEXT_PUBLIC_WHATSAPP_NUMBER=2347042505062
```