# Product Requirements Document — Lawluxe Nails

**Version:** 2.0  
**Date:** March 2026  
**Prepared for:** Lawluxe Nails  
**Stack:** Next.js 14 (App Router) · TypeScript · Supabase · Cloudinary · NextAuth.js · Vercel  

### Changelog — v2.0 (Inspo Update)

| Section | Change |
|---|---|
| §5.1 Homepage | Added: Features Strip, About/Brand Story section, Price Guide section, Specialists section, Testimonials section |
| §8 Database Schema | Added: `specialists` table, `testimonials` table |
| §7 Admin Dashboard | Added: Specialists panel, Testimonials panel |

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Business Goals & Success Metrics](#2-business-goals--success-metrics)
3. [Target Audience](#3-target-audience)
4. [Brand Identity](#4-brand-identity)
5. [Pages & Features](#5-pages--features)
6. [WhatsApp Ordering Flow](#6-whatsapp-ordering-flow)
7. [Admin Dashboard](#7-admin-dashboard)
8. [Database Schema](#8-database-schema)
9. [Tech Stack Decisions](#9-tech-stack-decisions)
10. [Non-Functional Requirements](#10-non-functional-requirements)
11. [Out of Scope (v1)](#11-out-of-scope-v1)

---

## 1. Project Overview

Lawluxe Nails is a Nigerian nail tech business offering press-on nails, nail kits, custom nail designs, and in-person nail services (manicure, pedicure, wig revamp, and wigging). The business currently operates via Instagram and WhatsApp.

This project delivers a full-stack web application that:

- Gives Lawluxe Nails a professional, luxury online presence
- Allows customers to browse products, configure customisations, build a cart, and send a pre-filled order via WhatsApp
- Allows customers to book nail appointments from available slots managed by the business owner
- Provides a secure admin dashboard for the business owner to manage products, orders, bookings, pricing, and schedule — without touching code

**WhatsApp number:** +2347042505062  
**Deployment target:** Vercel (free tier)  
**Primary language:** English

---

## 2. Business Goals & Success Metrics

### Goals

| Priority | Goal |
|---|---|
| 1 | Increase sales by providing a 24/7 accessible online shop |
| 2 | Improve brand professionalism with a luxury digital presence |
| 3 | Reach new customers beyond Instagram and WhatsApp referrals |
| 4 | Simplify the ordering process for both the customer and the business owner |

### Success Metrics (3–6 months post-launch)

- At least 20 WhatsApp orders per month originating from the website
- At least 10 bookings per month placed via the website
- Bounce rate under 60% on the shop page
- Business owner can manage all products and orders independently via the admin dashboard

---

## 3. Target Audience

| Attribute | Details |
|---|---|
| Gender | Primarily female |
| Age range | 18–40 |
| Location | Nigeria (primary), international (secondary) |
| Discovery channels | Instagram, WhatsApp referrals, walk-ins |
| Expectations | High — luxury feel, professional presentation, smooth ordering experience |

---

## 4. Brand Identity

| Attribute | Value |
|---|---|
| Business name | Lawluxe Nails |
| Tone | Modern, stylish, luxury |
| Feel | Elegant, premium, trustworthy |
| Primary colour | `#1A1A2E` — deep navy |
| Accent colour | `#C9A96E` — warm gold |
| Surface colour | `#FAF8F5` — warm off-white |
| Muted text | `#6B6A6A` — balanced grey |
| WhatsApp CTA colour | `#2D6A4F` — deep green |
| Display font | Playfair Display (headings) |
| Body font | DM Sans (body, UI) |

### Digital Signature Features

- Auto-watermark on all product images uploaded via admin (handled by Cloudinary transformation preset)
- Branded WhatsApp order message format with order ID
- Consistent invoice/order summary layout

---

## 5. Pages & Features

### 5.1 Customer-Facing Pages

#### `/` — Homepage

> **v2.0:** Hero updated to split two-column layout. Five new sections added based on design inspo.

- **Hero** — split two-column layout (text left, contained nail photo right) on cream background. Includes headline, sub-copy, two CTAs (Book Appointment, Shop Now), and a social proof row (5 stars + "See Reviews" link). Features a small featured product mini-card below the hero image.
- **Features Strip** — dark navy band with 3 feature blocks: Convenient Location, Expert Nail Artists, Creative Nail Designs.
- **About / Brand Story** — two-column layout: collage of two overlapping nail photos on the left, brand story text + CTA on the right.
- **Services** — 4 service cards: Manicure, Pedicure, Wig Revamp, Wigging. Each with icon, name, and short description.
- **Price Guide** — two-column pricing table with category thumbnail, service names, and prices. Managed via admin pricing panel.
- **Featured Products** — up to 4 products curated by admin, displayed in a square-card grid.
- **Gallery Teaser** — two-column: text + CTA on left, 2×2 image grid on right. Links to `/gallery`.
- **Specialists** — 3 specialist cards with headshot, name, and role. Data managed via admin.
- **Testimonials** — 3 testimonial cards with 5 stars, quote, customer name and location.
- **Footer** — WhatsApp contact link, social links, navigation.

#### `/shop` — Shop
- Grid of all available products
- Filter by category: Press-on Nails, Nail Kits, Custom Designs, Services
- Each product card shows: watermarked image, name, starting price, customisation badge
- Clicking a card goes to the product detail page

#### `/shop/[slug]` — Product Detail
- Image gallery (watermarked, multiple angles if available)
- Product name, description, base price
- Customisation selector (where applicable):
  - Size (XS, S, M, L, XL)
  - Shape (Square, Oval, Almond, Coffin, Stiletto)
  - Colour (colour swatch picker from admin-configured options)
  - Length (Short, Medium, Long)
- Dynamic price update based on selected options
- "Add to Cart" button
- Related products section

#### `/cart` — Cart
- List of all cart items with selected customisations and individual prices
- Order subtotal
- Customer details form: Name, Phone number
- "Send Order via WhatsApp" button (primary CTA)
- On click: saves order to Supabase (status: `pending`), then opens `wa.me` pre-filled message

#### `/booking` — Booking
- Service picker (Manicure, Pedicure, Wig Revamp, Wigging)
- Available date and time slot picker (fetched from admin-managed slots)
- Customer details form: Name, Phone number, optional notes
- Confirmation message on successful booking
- Booked slots are marked unavailable in real time

#### `/gallery` — Gallery
- Masonry or grid layout of nail work photos
- All images are watermarked (served from Cloudinary)
- Lightbox on click for full view
- "Book a Session" floating CTA

#### `/about` — About
- Brand story
- Services overview
- Contact section with WhatsApp link

---

## 6. WhatsApp Ordering Flow

### Step-by-step

1. Customer adds items to cart with customisation options selected
2. Customer fills in their Name and Phone number on the cart page
3. Customer clicks **"Send Order via WhatsApp"**
4. The order is saved to Supabase with status `pending` and a unique order number (format: `#LLN-XXXXX`)
5. A `wa.me` deep link opens WhatsApp with a pre-filled message sent to `+2347042505062`

### Pre-filled WhatsApp message format

```
Hello Lawluxe Nails! 💅

I'd like to place an order:

• 2x Custom Press-On Nails
  → Size: Medium | Shape: Almond | Colour: Nude Pink | Length: Short

• 1x Wig Revamp Service

Subtotal: ₦18,500

Customer Name: Amara Johnson
Phone: 08012345678

Order ID: #LLN-00042
```

6. Business owner receives the message on WhatsApp
7. Business owner confirms the order and updates its status in the admin dashboard (`confirmed` or `completed`)

---

## 7. Admin Dashboard

**Route:** `/admin` — protected via NextAuth.js (credentials provider, username + password)  
**Access:** Business owner only

### 7.1 Products Panel — `/admin/products`
- Table listing all products (name, category, price, availability toggle, actions)
- Add new product: name, slug (auto-generated), description, category, base price, availability
- Upload product images (directly to Cloudinary — auto-watermarked via transformation preset)
- Edit existing product
- Delete product (with confirmation)

### 7.2 Orders Panel — `/admin/orders`
- Table listing all incoming orders (order ID, customer name, phone, items, total, status, date)
- Filter by status: All / Pending / Confirmed / Completed
- Click an order to expand full details
- Update order status inline (Pending → Confirmed → Completed)

### 7.3 Schedule Panel — `/admin/schedule`
- Calendar view of available and booked slots
- Add new available time slots (date, start time, end time, service type)
- Remove available slots
- View upcoming bookings with customer details and service type
- Mark a booking as completed

### 7.4 Pricing & Options Panel — `/admin/pricing`
- View all customisation options per product
- Add, edit, or remove options (label, type: size/shape/colour/length, price modifier)
- Price modifiers can be positive (add to base price) or zero (included)

### 7.5 Specialists Panel — `/admin/specialists` *(new v2.0)*
- Table listing all specialists (name, role, photo, display order)
- Add new specialist: name, role, photo upload (to Cloudinary)
- Edit and delete existing specialists
- Drag-to-reorder display order (or manual order number input)

### 7.6 Testimonials Panel — `/admin/testimonials` *(new v2.0)*
- Table listing all testimonials (customer name, location, quote preview, display order)
- Add new testimonial: customer name, location, quote text, optional avatar photo upload
- Edit and delete existing testimonials
- Toggle visibility (show/hide on homepage without deleting)

---

## 8. Database Schema

### `products`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| name | text | Product name |
| slug | text | Unique, URL-safe |
| description | text | |
| category | text | press-on, kit, custom, service |
| base_price | numeric | In Naira |
| images | jsonb | Array of Cloudinary URLs |
| is_available | boolean | Default true |
| is_featured | boolean | For homepage section |
| created_at | timestamptz | |

### `customisation_options`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| product_id | uuid | Foreign key → products |
| option_type | text | size, shape, colour, length |
| label | text | e.g. "Almond", "Short" |
| price_modifier | numeric | Added to base price |

### `orders`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| order_number | text | Format: LLN-XXXXX |
| customer_name | text | |
| customer_phone | text | |
| items | jsonb | Array of {product, options, qty, price} |
| total_price | numeric | |
| status | text | pending, confirmed, completed |
| created_at | timestamptz | |

### `bookings`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| customer_name | text | |
| customer_phone | text | |
| service_type | text | manicure, pedicure, wig_revamp, wigging |
| slot_id | uuid | Foreign key → slots |
| status | text | pending, confirmed, completed |
| notes | text | Optional customer notes |
| created_at | timestamptz | |

### `slots`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| date | date | |
| start_time | time | |
| end_time | time | |
| is_available | boolean | Set to false when booked |
| service_type | text | Optional slot-specific service |

### `gallery_images`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| cloudinary_url | text | Watermarked image URL |
| caption | text | Optional |
| created_at | timestamptz | |

### `specialists` *(new v2.0)*
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| name | text | Specialist full name |
| role | text | e.g. "Senior Nail Artist" |
| photo_url | text | Cloudinary URL |
| display_order | integer | Controls card order on homepage |
| created_at | timestamptz | |

### `testimonials` *(new v2.0)*
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| customer_name | text | |
| location | text | e.g. "Lagos, Nigeria" |
| quote | text | Max ~200 characters for display |
| avatar_url | text | Optional Cloudinary URL |
| is_visible | boolean | Toggle visibility without deleting |
| display_order | integer | Controls card order on homepage |
| created_at | timestamptz | |

### `admin_users`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| email | text | Admin login email |
| password_hash | text | Hashed via bcrypt |

---

## 9. Tech Stack Decisions

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 14 App Router | Full-stack, SSR, API routes, Vercel-native |
| Language | TypeScript | Type safety, better developer experience |
| Database | Supabase (Postgres) | Free tier, great SDK, real-time capable |
| ORM / Query | Supabase JS client | Sufficient for this scope |
| Image storage | Cloudinary | Auto-watermark via upload transformation preset |
| Authentication | NextAuth.js (credentials) | Simple username/password for single admin |
| Styling | Tailwind CSS | Rapid styling, utility-first |
| State (cart) | Zustand | Lightweight, no boilerplate |
| Deployment | Vercel | Native Next.js, free tier, environment variable support |

---

## 10. Non-Functional Requirements

| Requirement | Target |
|---|---|
| Mobile responsiveness | All pages fully responsive (320px and above) |
| Performance | Lighthouse score ≥ 80 on mobile |
| Image optimisation | All images served via `next/image` with lazy loading |
| SEO | `generateMetadata` on all public pages (title, description, OG tags) |
| Security | `/admin` routes protected via NextAuth middleware |
| Accessibility | Semantic HTML, alt text on all images, keyboard-navigable |
| Uptime | Vercel free tier SLA (~99.9% for static/SSR) |

---

## 11. Out of Scope (v1)

The following features are intentionally excluded from the first version and may be considered for a future release:

- Online payment integration (Paystack, Flutterwave)
- Customer accounts and order history
- Email/SMS order notifications
- Multi-language support (Yoruba, French)
- Loyalty or referral programme
- Blog or editorial content section
- Live chat widget
- Stock / inventory tracking per product variant