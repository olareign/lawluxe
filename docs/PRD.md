# Lawluxe Nails — Product Requirements Document
**Version 4.0 — Updated after Phase 2B + 2C**

---

## 1. Business Overview

**Business name:** Lawluxe Nails
**WhatsApp:** +2347042505062
**Location:** Nigeria
**Market:** Nigerian customers + international diaspora
**Positioning:** Premium luxury nail care and custom nail art brand

### Business Goals
1. Increase product sales through an online shop
2. Allow customers to book appointments without manual back-and-forth
3. Give the business owner a central admin panel to manage everything
4. Build brand credibility through a polished digital presence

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

**Positioning:** Luxury. Every design decision reinforces premium quality.

| Token | Hex | Usage |
|---|---|---|
| Navy | `#1A1A2E` | Primary bg, text, buttons |
| Gold | `#C9A96E` | Accents, prices, overlines |
| Cream | `#FAF8F5` | Page backgrounds |
| White | `#FFFFFF` | Cards, inputs |

**Typography:**
- Display / Headings: Playfair Display (serif)
- Body / UI: DM Sans (sans-serif)

---

## 5. Authentication & Access Rules

| Action | Auth Required |
|---|---|
| Browse any public page | ❌ No |
| Browse shop, view products | ❌ No |
| Add to cart, send WhatsApp order | ❌ No |
| **Book an appointment** | ✅ Yes — customer account |
| Access admin dashboard | ✅ Yes — admin account only |

### Customer Auth Flow
- Guest browsing: full access to all public pages and cart
- Booking attempt without login → redirect to `/login?next=/booking`
- After login → redirect back to `/booking`
- Registration: name, email, password (min 8 characters)
- Auto-login after registration → redirect to `/booking`

### Admin Auth Flow
- Separate admin accounts in `admin_users` table
- Admin logs in at `/admin/login`
- Protected by middleware on `/admin/*`
- Completely separate from customer sessions

---

## 6. Navigation Structure

### Desktop Navbar
```
[Lawluxe Nails]  Shop · Services · Pricing · Gallery · More▾  [Cart] [Book Now]
```
**More dropdown:** Reviews · FAQ · Location · About

### Mobile Drawer
All 8 links listed vertically + "Book an Appointment" button at bottom.

### Footer — 4 columns
1. Brand: logo, tagline, Instagram + WhatsApp icons
2. Services: Shop · Services · Pricing · Gallery
3. Info: Book · Reviews · FAQ · Location · About
4. Contact: phone, WhatsApp button, address

---

## 7. Customer Pages — Complete List

### 7.1 Homepage (`/`)
Nine sections in scroll order:
1. Hero — headline left, nail photo right, mini product card, 2 CTAs, star rating
2. Features Strip — dark navy, 3 icon blocks
3. About Teaser — collage images + copy + secondary CTA
4. Services — 4 service cards
5. Price Guide — 2-column table with category thumbnails (DB-driven via `service_prices`)
6. Featured Products — 3-column grid, hidden if empty
7. Gallery Teaser — text LEFT, single large photo RIGHT, fallback if empty
8. Specialists — 3-column grid, fallback portraits if DB empty
9. Testimonials — 3-column grid, fallback quotes if DB empty

### 7.2 Shop (`/shop`)
- Sticky category filter: All / Press-On / Kits / Custom
- 4-col desktop, 3-col tablet, 2-col mobile product grid
- Empty state if no products in DB

### 7.3 Product Detail (`/shop/[slug]`)
- Breadcrumb: Home / Shop / Product Name
- Main image (4/5 ratio) + thumbnail row
- Customisation picker — options update total price dynamically
- "Add to Cart" — no login required
- Related products grid below

### 7.4 Cart (`/cart`)
- Cart items: image, name, options, qty controls, remove, price
- Order summary: subtotal, name input, phone input
- WhatsApp button: validates → saves order (LLN-XXXXX) → opens wa.me → clears cart
- Empty state with Browse Shop CTA

### 7.5 Booking (`/booking`) — LOGIN REQUIRED
- Unauthenticated → redirect to `/login?next=/booking`
- Step 1: Choose service (radio cards)
- Step 2: Date tabs → time slot grid (from `slots` table)
- Step 3: Name (pre-filled), phone, notes (optional)
- Sticky right: live booking summary + Confirm Booking button
- Success: booking reference LLX-XXXXX + WhatsApp shortcut

### 7.6 Gallery (`/gallery`)
- CSS columns masonry grid
- Hover: dark overlay + eye icon
- Click: lightbox via yet-another-react-lightbox
- Empty state if no images
- Bottom CTA: Book Now

### 7.7 About (`/about`)
- Brand story with collage images
- Services grid (4 cards)
- Specialists grid (DB, hidden if empty)
- Values section (3 cards)
- Dark CTA: Book Now + Shop Products

### 7.8 Services (`/services`) ← NEW
- Admin-editable service cards from `services` table
- Each card: image, name, description, duration, starting price, Book Now link
- Bottom CTA to /booking

### 7.9 Reviews (`/reviews`) ← NEW
- All testimonials from `testimonials` table
- Fallback Nigerian testimonials if DB empty
- 3-column TestimonialCard grid

### 7.10 FAQ (`/faq`) ← NEW
- Accordion grouped by category: general / booking / products / pricing
- Data from `faqs` table (seeded with 8 default FAQs)
- "Still have a question?" WhatsApp CTA at bottom

### 7.11 Location (`/location`) ← NEW
- Left: Google Maps iframe (embed URL from `location_settings`)
- Right: address card, contact card (phone + WhatsApp button), opening hours card
- All data from `location_settings` table (single row, admin-editable)

### 7.12 Pricing (`/pricing`) ← NEW
- One card per category: Manicure / Pedicure / Wig Revamp / Wigging
- Each card: category header + price rows (name, duration, price)
- Data from `service_prices` table (seeded with 14 default prices)
- Bottom dark CTA: Book an Appointment

### 7.13 Login (`/login`)
- Email + password, `useSearchParams` wrapped in `<Suspense>`
- Contextual subtitle when `?next=/booking`
- Success message when `?registered=1`
- Link to /register

### 7.14 Register (`/register`)
- Name, email, password, confirm password
- Validates password match + min length client-side
- Server: duplicate email check, bcrypt hash, insert to `customers`
- Auto-login → redirect to /booking

---

## 8. Admin Pages — Complete List

All protected by middleware. Require `role: 'admin'` in session.

| Page | Path | What it manages |
|---|---|---|
| Dashboard | `/admin` | Stats + recent orders |
| Products | `/admin/products` | CRUD products + Cloudinary upload |
| Orders | `/admin/orders` | WhatsApp orders + status |
| Schedule | `/admin/schedule` | Create + manage appointment slots |
| Bookings | `/admin/bookings` | Customer bookings + status |
| Gallery | `/admin/gallery` | Gallery images + Cloudinary upload |
| Specialists | `/admin/specialists` | Specialist profiles + photos |
| Testimonials | `/admin/testimonials` | Testimonials + visibility toggle |
| Services | `/admin/services` | Service cards on /services page |
| Pricing | `/admin/pricing` | All service prices on /pricing page |
| FAQs | `/admin/faqs` | FAQ questions + answers |
| Location | `/admin/location` | Address, map URL, opening hours |

---

## 9. WhatsApp Order Message Format

```
Hello Lawluxe Nails! 💅

I'd like to place an order:

• 1x Classic Press-On Set
  → Shape: Almond | Length: Medium | Colour: Nude

Subtotal: ₦25,000

Customer Name: Amara Johnson
Phone: +2348012345678

Order ID: LLN-00001
```

---

## 10. Database Schema — Complete (14 tables)

```sql
-- Phase 1 core tables
create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  password_hash text not null,
  created_at timestamptz default now()
);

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

create table customisation_options (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  option_type text not null check (option_type in ('size','shape','colour','length')),
  label text not null,
  price_modifier numeric(10,2) default 0
);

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

create table slots (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time not null,
  is_available boolean default true,
  service_type text,
  created_at timestamptz default now()
);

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

create table gallery_images (
  id uuid primary key default gen_random_uuid(),
  cloudinary_url text not null,
  cloudinary_public_id text,
  caption text,
  display_order integer default 0,
  created_at timestamptz default now()
);

create table specialists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  photo_url text not null,
  display_order integer default 0,
  created_at timestamptz default now()
);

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

create table admin_users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  created_at timestamptz default now()
);

-- Phase 2C tables (new pages)
create table services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  duration text,
  starting_price numeric(10,2),
  image_url text,
  icon text default 'sparkles',
  is_visible boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

create table faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text default 'general',
  is_visible boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

create table service_prices (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null,
  price numeric(10,2) not null,
  description text,
  duration text,
  is_visible boolean default true,
  display_order integer default 0,
  created_at timestamptz default now()
);

create table location_settings (
  id uuid primary key default gen_random_uuid(),
  business_name text default 'Lawluxe Nails',
  address_line1 text not null default 'Lagos, Nigeria',
  address_line2 text,
  city text default 'Lagos',
  state text default 'Lagos State',
  country text default 'Nigeria',
  phone text default '+2347042505062',
  whatsapp text default '2347042505062',
  email text,
  google_maps_embed_url text,
  opening_hours jsonb default '[]',
  created_at timestamptz default now()
);
```

---

## 11. Fallback Image Strategy

All fallback images live in `lib/images.ts` using stable Unsplash URLs.
DB values from Cloudinary override fallbacks automatically when admin uploads real content.

| Section | Fallback |
|---|---|
| Hero photo | `IMAGES.hero` |
| About collage back | `IMAGES.aboutBack` |
| About collage front | `IMAGES.aboutFront` |
| Price guide manicure thumb | `IMAGES.manicureThumb` |
| Price guide pedicure thumb | `IMAGES.pedicureThumb` |
| Gallery teaser | `IMAGES.galleryTeaser` |
| Specialists (3 portraits) | `IMAGES.specialists[0..2]` |

---

## 12. Tech Stack

| Layer | Choice | Version |
|---|---|---|
| Framework | Next.js | **15.x** (NOT 16.x) |
| Language | TypeScript | latest |
| Styling | Tailwind CSS | **3.4.x** (NOT v4) |
| Database | Supabase | latest client |
| Auth | NextAuth.js | **4.x** (NOT v5) |
| Images | Cloudinary | latest SDK |
| Lightbox | yet-another-react-lightbox | latest |
| Cart State | Zustand | latest |
| Icons | Lucide React | latest |
| Package Manager | pnpm | latest |
| Deployment | Vercel | — |

---

## 13. Environment Variables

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