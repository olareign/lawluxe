# Lawluxe Nails — UI Design System
**Version 3.0 — Fresh Start**

---

## 1. Design Philosophy

**Refined Luxury Editorial.** The UI must feel expensive, confident, and clean. Think premium Nigerian fashion brand meets international nail studio. Not minimal to the point of cold, but never busy or cluttered. Every element earns its place.

**Key principles:**
- Serif display font for all headings — signals luxury and tradition
- Gold is used sparingly — only for accents, prices, and key CTAs. Never for backgrounds.
- Generous white space — sections breathe, content isn't crowded
- Cream background (not white) — softer and warmer than pure white
- Navy for authority — buttons, dark sections, text

---

## 2. Colour System

```typescript
// In tailwind.config.ts these map to:
// bg-brand-navy, text-brand-gold, bg-brand-cream etc.

Navy       #1A1A2E   — primary backgrounds, main text, buttons
Navy Light #252540   — hover states on navy buttons
Gold       #C9A96E   — accents, prices, star icons, overlines
Gold Dark  #A8843E   — gold hover states, gold text on light bg
Cream      #FAF8F5   — main page background
Cream Dark #F0EDE8   — slightly darker cream for alternate rows/sections
White      #FFFFFF   — cards, inputs, surfaces on cream backgrounds
Gray 100   #F5F4F1   — skeleton loading, image placeholders
Gray 200   #E8E6E1   — borders, dividers
Gray 300   #CCC9C2   — subtle borders
Gray 400   #A8A49C   — muted text, helper text, placeholders
Gray 500   #6B6A6A   — secondary text, sub-copy
Gray 600   #4A4A4A   — body text on white backgrounds
```

### Colour Usage Rules
- **Never** use gold as a button background on light sections
- **Never** use navy text on navy backgrounds
- Gray 500 is the default body text colour on cream/white backgrounds
- Gray 400 is for placeholders, helper text, and captions only

---

## 3. Typography

### Font Loading (in `app/layout.tsx`)
```typescript
import { Playfair_Display, DM_Sans } from 'next/font/google'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  weight: ['300', '400', '500'],
})
// Apply both variables to <html>
```

### Type Scale

| Class | Font | Size | Weight | Usage |
|---|---|---|---|---|
| `font-display text-6xl font-semibold` | Playfair | 60px | 600 | Hero headline (desktop) |
| `font-display text-5xl font-semibold` | Playfair | 48px | 600 | Hero headline (tablet) |
| `font-display text-4xl font-semibold` | Playfair | 36px | 600 | Hero headline (mobile) |
| `font-display text-3xl font-medium` | Playfair | 30px | 500 | Section headings |
| `font-display text-2xl font-medium` | Playfair | 24px | 500 | Sub-headings |
| `font-display text-xl font-medium` | Playfair | 20px | 500 | Card headings |
| `font-display text-lg font-medium` | Playfair | 18px | 500 | Feature titles |
| `font-display text-base font-medium` | Playfair | 16px | 500 | Product names |
| `font-body text-lg leading-relaxed` | DM Sans | 18px | 400 | Hero sub-copy |
| `font-body text-base leading-relaxed` | DM Sans | 16px | 400 | Body paragraphs |
| `font-body text-sm` | DM Sans | 14px | 400 | UI text, descriptions |
| `font-body text-xs` | DM Sans | 12px | 400 | Captions, badges, helpers |
| `font-body text-xs font-medium tracking-widest uppercase` | DM Sans | 12px | 500 | Section overlines |

### Rules
- `font-display` for ALL headings (h1–h4) and the brand name
- `font-body` for ALL other text (paragraphs, labels, buttons, nav links, badges)
- Section overlines (small uppercase text above headings) always use gold: `text-brand-gold`

---

## 4. Spacing

Use Tailwind's default spacing scale. Key values used throughout:

| Token | Value | Common usage |
|---|---|---|
| `p-4` | 16px | Card internal padding (mobile) |
| `p-5` | 20px | Card internal padding (featured) |
| `p-6` | 24px | Card internal padding (desktop), admin panel sections |
| `px-4 sm:px-6 lg:px-8` | variable | Standard page horizontal padding |
| `py-12` | 48px | Page header padding |
| `py-16` | 64px | Section padding (smaller sections) |
| `py-20` | 80px | Section padding (major sections) |
| `gap-4` | 16px | Product grid gap (mobile) |
| `gap-6` | 24px | Product grid gap (desktop) |
| `gap-12` | 48px | Two-column layout gap |
| `max-w-7xl mx-auto` | 1280px max | Content container |

---

## 5. Shadows

```
shadow-sm    — 0 1px 3px rgba(26,26,46,0.06)     — default card
shadow-md    — 0 4px 16px rgba(26,26,46,0.08)     — elevated card, modals
shadow-hover — 0 8px 24px rgba(26,26,46,0.12)     — card on hover
shadow-gold-glow — 0 0 0 3px rgba(201,169,110,0.25) — focused inputs
```

---

## 6. Border Radius

```
rounded-md  — 8px   — buttons, inputs, small cards
rounded-lg  — 12px  — product cards, images, main cards
rounded-xl  — 16px  — modals, large panels
rounded-full — 9999px — badges, pills, avatar circles
```

---

## 7. Component Specs

### 7.1 Button

Three variants. Always use `font-body font-medium tracking-wide`. No custom fonts.

```typescript
// Primary — navy bg, cream text
className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"

// Secondary — transparent, gold border
className="inline-flex items-center justify-center gap-2 rounded-md bg-transparent text-brand-navy font-body font-medium tracking-wide border border-brand-gold transition-all duration-150 hover:bg-brand-gold hover:text-brand-navy active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"

// Ghost — no bg, no border
className="inline-flex items-center justify-center gap-2 rounded-md bg-transparent text-gray-500 font-body font-medium transition-colors duration-150 hover:text-brand-navy hover:bg-gray-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
```

Sizes: `px-4 py-2 text-xs` (sm) · `px-6 py-3 text-sm` (md) · `px-8 py-4 text-base` (lg)

### 7.2 Input

```typescript
// Base input
className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"

// Error state — add these classes:
"border-status-error focus:border-status-error"

// Label
className="block font-body text-sm font-medium text-brand-navy mb-1.5"

// Error text
className="mt-1.5 font-body text-xs text-status-error"

// Helper text
className="mt-1.5 font-body text-xs text-gray-400"
```

### 7.3 Badge

```typescript
// Base
className="inline-flex items-center px-3 py-1 rounded-full font-body text-xs font-medium tracking-wide uppercase"

// press-on variant: "bg-brand-cream text-brand-navy border border-gray-200"
// service variant:  "bg-brand-navy text-brand-cream"
// custom variant:   "bg-brand-gold/10 text-brand-gold-dark border border-brand-gold/30"
// kit variant:      "bg-gray-100 text-gray-600"
```

### 7.4 Card (base)

```typescript
className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden transition-all duration-150 hover:shadow-hover hover:-translate-y-1"
```

Card content padding: `p-4` (sm) · `p-5` (md) · `p-6` (lg)

### 7.5 Product Card

Always square image. NEVER portrait/4:5.

```
┌─────────────────────┐
│   [Square Image]    │  ← aspect-square, object-cover
│  [Category Badge]   │  ← absolute, top-3 left-3
└─────────────────────┘
│ Product Name        │  ← font-display text-base font-medium
│ From ₦12,500        │  ← font-display text-sm text-brand-gold
└─────────────────────┘
```

```typescript
// Card wrapper
className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden transition-all duration-150 hover:shadow-hover hover:-translate-y-1 group cursor-pointer block"

// Image container — ALWAYS square
className="relative aspect-square overflow-hidden rounded-t-lg bg-gray-100"

// Image (use <img> for Cloudinary, <div> placeholder for missing)
className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"

// Content
className="p-4"

// Product name
className="font-display text-base font-medium text-brand-navy leading-tight line-clamp-2"

// Price
className="font-display text-sm text-brand-gold mt-1"
```

### 7.6 Navbar

```typescript
// Root nav — fixed
className="fixed top-0 left-0 right-0 z-40 bg-brand-cream/95 backdrop-blur-md border-b border-gray-200 transition-shadow duration-150"
// Add "shadow-sm" class on scroll

// Inner container
className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"

// Logo
className="font-display text-xl font-semibold text-brand-navy tracking-tight flex-shrink-0"

// Desktop nav link (inactive)
className="font-body text-sm font-medium text-gray-500 hover:text-brand-navy transition-colors duration-150"

// Desktop nav link (active)
className="font-body text-sm font-medium text-brand-navy"

// Cart icon button
className="relative p-2 text-brand-navy hover:text-brand-gold transition-colors duration-150"

// Cart count badge
className="absolute -top-1 -right-1 w-4 h-4 bg-brand-gold text-brand-navy rounded-full text-[10px] font-medium flex items-center justify-center"
```

### 7.7 Footer

```typescript
// Root
className="bg-brand-navy text-brand-cream"

// Main grid
className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-12"

// Column heading (overline style)
className="font-body text-xs font-medium tracking-widest uppercase text-brand-cream/30 mb-5"

// Footer link
className="font-body text-sm text-brand-cream/60 hover:text-brand-gold transition-colors duration-150"

// Copyright bar
className="border-t border-white/10 py-6"
```

### 7.8 Admin Sidebar

```typescript
// Root
className="fixed left-0 top-0 h-full w-64 bg-brand-navy flex flex-col z-30"

// Logo area
className="px-6 py-5 border-b border-white/10"

// Nav item (inactive)
className="mx-3 px-3 py-2.5 rounded-md flex items-center gap-3 font-body text-sm font-medium text-brand-cream/60 cursor-pointer transition-colors duration-150 hover:text-brand-cream hover:bg-white/5"

// Nav item (active)
className="mx-3 px-3 py-2.5 rounded-md flex items-center gap-3 font-body text-sm font-medium text-brand-navy bg-brand-gold cursor-pointer"

// Logout button area
className="mt-auto px-6 py-5 border-t border-white/10"
```

### 7.9 Order/Booking Status Badge

```typescript
// pending
className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200"

// confirmed
className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200"

// completed
className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200"

// cancelled
className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200"
```

### 7.10 Data Table (Admin)

```typescript
// Wrapper
className="w-full overflow-x-auto rounded-lg border border-gray-200"

// Table
className="w-full text-left border-collapse"

// Header row
className="bg-gray-50 border-b border-gray-200"

// Header cell
className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"

// Body row
className="border-b border-gray-200 last:border-b-0 transition-colors duration-150 hover:bg-gray-50"

// Body cell
className="px-4 py-3 font-body text-sm text-brand-navy"

// Muted cell (dates, IDs)
className="px-4 py-3 font-body text-sm text-gray-400"

// Action cell (right-aligned)
className="px-4 py-3 text-right whitespace-nowrap"
```

### 7.11 Slot Picker (Booking)

```typescript
// Date tabs scroll row
className="flex gap-2 overflow-x-auto pb-2 scrollbar-none"

// Date tab (unselected)
className="flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-lg border border-gray-200 cursor-pointer transition-all duration-150 hover:border-brand-gold min-w-[64px]"

// Date tab (selected)
className="flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-lg border border-brand-gold bg-brand-navy text-brand-cream min-w-[64px]"

// Day name inside tab
className="font-body text-xs uppercase tracking-widest text-current"

// Date number inside tab
className="font-display text-xl font-medium text-current mt-0.5"

// Time slots grid
className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-4"

// Time slot (available)
className="px-3 py-2.5 rounded-md border border-gray-200 text-center font-body text-sm text-gray-500 cursor-pointer transition-all duration-150 hover:border-brand-gold hover:text-brand-navy"

// Time slot (selected)
className="px-3 py-2.5 rounded-md border border-brand-gold bg-brand-gold/10 text-brand-navy font-medium"

// Time slot (unavailable)
className="px-3 py-2.5 rounded-md border border-gray-100 text-center font-body text-sm text-gray-300 cursor-not-allowed line-through bg-gray-50"
```

### 7.12 WhatsApp Button

```typescript
className="w-full flex items-center justify-center gap-3 px-8 py-4 rounded-md bg-[#25D366] text-white font-body text-base font-medium transition-all duration-150 hover:bg-[#1DA851] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
```

Always include the WhatsApp SVG logo inline (not Lucide — Lucide doesn't have WhatsApp):
```tsx
<svg viewBox="0 0 24 24" className="w-5 h-5 fill-current flex-shrink-0" aria-hidden="true">
  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
</svg>
```

---

## 8. Page Layouts

### 8.1 Homepage

```
NAVBAR (fixed, h-16)
─────────────────────────────────────────────────────
HERO (pt-32 pb-20, bg-brand-cream)
  grid: 2 cols on lg+, stacked on mobile
  Left:  overline · headline · sub-copy · 2 CTAs · stars + review link
  Right: placeholder div [aspect-4/5, rounded-lg, bg-gray-100]
         + featured product mini-card below
─────────────────────────────────────────────────────
FEATURES STRIP (py-14, bg-brand-navy)
  grid: 3 cols with dividers
  Each: icon circle · title · description
─────────────────────────────────────────────────────
ABOUT (py-20, bg-brand-cream, overflow-hidden)
  grid: 2 cols on lg+
  Left:  CollageImageBlock (two div placeholders, offset + rotated)
  Right: overline · heading · 2 paragraphs · secondary button
─────────────────────────────────────────────────────
SERVICES (py-16, bg-white)
  centred overline + heading
  grid: 4 cols (2 on mobile)
  Each card: icon circle · name · description
─────────────────────────────────────────────────────
PRICE GUIDE (py-20, bg-white)
  centred overline + heading + sub-copy
  grid: 2 cols
  Each: category emoji + name · price rows
─────────────────────────────────────────────────────
FEATURED PRODUCTS (py-20, bg-brand-cream)
  overline + heading (left) · "View All" link (right)
  grid: 4 cols (2 on mobile) — HIDDEN if no products
─────────────────────────────────────────────────────
GALLERY TEASER (py-20, bg-white)
  grid: 2 cols on lg+
  Left:  overline · heading · description · secondary button
  Right: 2×2 image grid (skeleton if no images)
─────────────────────────────────────────────────────
SPECIALISTS (py-20, bg-brand-cream)
  centred overline + heading + sub-copy
  grid: 3 cols — HIDDEN if no specialists
─────────────────────────────────────────────────────
TESTIMONIALS (py-20, bg-white)
  centred overline + heading
  grid: 3 cols (1 on mobile) — HIDDEN if no testimonials
─────────────────────────────────────────────────────
FOOTER (bg-brand-navy)
```

### 8.2 Shop Page

```
NAVBAR
PAGE HEADER (py-12, bg-white, border-b)
  centred: overline + h1
STICKY CATEGORY FILTER (top-[64px])
  pill tabs: All · Press-On · Kits · Custom
PRODUCT GRID (py-12)
  4 cols desktop · 3 tablet · 2 mobile
  Empty state: centred message if no products
FOOTER
```

### 8.3 Product Detail

```
NAVBAR
BREADCRUMB (Home / Shop / Product Name)
TWO COLUMN GRID [55% | 45%]
  Left:  main image (4/5 ratio) + thumbnails row
  Right: category badge · name · price
         customisation picker · dynamic price total
         "Add to Cart" button · description
RELATED PRODUCTS (grid, 4 col)
FOOTER
```

### 8.4 Cart

```
NAVBAR
TWO COLUMN GRID [flex-1 | 380px sticky]
  Left:  cart items list (CartItem per line)
  Right: "Order Summary" card
           subtotal
           Name input (required)
           Phone input (required)
           WhatsApp button
           reassurance text below button
  Empty state: icon + message + "Browse Shop" button
FOOTER
```

### 8.5 Booking (Login Required)

```
NAVBAR
PAGE HEADER: "Book a Session"
TWO COLUMN [main | 320px sticky summary]
  Left:
    Step 1: Service selector (radio cards)
    Step 2: SlotPicker (date tabs + time grid)
    Step 3: Name, phone, notes form
  Right sticky:
    Selected service
    Selected date + time
    Name, phone
    "Confirm Booking" primary button
FOOTER
```

### 8.6 Login / Register

```
(No Navbar/Footer — auth layout)
CENTRED CARD (max-w-md, bg-white, rounded-xl, shadow-md)
  Brand name (font-display)
  Sub-label
  Form fields
  Submit button
  Link to register / login
```

### 8.7 Admin Shell

```
SIDEBAR (fixed, w-64, bg-brand-navy)
  Logo area
  Nav items with icons
  Logout at bottom
MAIN CONTENT (ml-64)
  TOPBAR (h-16, bg-white, border-b)
    Page title · breadcrumb
  CONTENT AREA (p-6 lg:p-8, bg-gray-100)
    Page-specific content on bg-white cards
```

---

## 9. Responsive Breakpoints

| Breakpoint | Token | Min-width | Key behaviour |
|---|---|---|---|
| Mobile | (default) | 0 | Single column, hamburger nav |
| Small | `sm:` | 640px | 2-col grids |
| Medium | `md:` | 768px | 3-col grids, side-by-side layouts |
| Large | `lg:` | 1024px | Desktop layout, sidebar appears, 4-col grids |

### Key Responsive Rules
- Navbar hamburger shown below `lg:` — shows full nav above
- Admin sidebar hidden below `lg:` — show as drawer on mobile
- Cart + booking two-col layouts stack below `lg:`
- Product detail two-col stacks below `md:`
- All product grids: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`
- Hero text scale: `text-4xl md:text-5xl lg:text-6xl`

---

## 10. Accessibility Rules

- Every `<img>` and `<Image>` must have a descriptive `alt`
- Decorative images: `alt=""`
- Every `<input>` must have a linked `<label>` via `htmlFor` + `id`
- Required fields: `aria-required="true"` + visual `*`
- All icon-only buttons must have `aria-label`
- Interactive elements must be keyboard-navigable
- Error messages must use `role="alert"` so screen readers announce them
- Cart count badge must be inside the button's `aria-label` (e.g. "View cart, 3 items")

---

## 11. Image Strategy

**Phase 1–4:** Use `<div>` placeholders with `bg-gray-100` and emoji for all missing images. No broken `<img>` tags pointing at files that don't exist.

**For Cloudinary images (products, gallery, specialists):**
- Use `<img src={cloudinaryUrl} />` with `className="w-full h-full object-cover"`
- OR use `next/image` — Cloudinary domain is registered in `next.config.ts`
- Never use `next/image` with local `/public/images/` paths that don't physically exist

**Phase 5 (real content):** Business owner uploads photos via admin panel → Cloudinary URLs stored in DB → replace placeholder divs with real `<img>` or `next/image` components.

---

## 12. Animation

Very minimal. Luxury brands don't bounce or fly around.

```typescript
// Page entry (apply to hero left column only)
className="animate-fade-in-up"

// All hover transitions
"transition-all duration-150"   // buttons, links, interactive elements
"transition-shadow duration-150" // cards on hover

// Image zoom on card hover (use group)
"transition-transform duration-300 group-hover:scale-105"
```

Never animate layout properties (width, height, top, left). Only `transform` and `opacity`. Wrap `@keyframes` in `@media (prefers-reduced-motion: no-preference)` if adding custom CSS animations.

---

## 13. Loading States

```typescript
// Skeleton shimmer (apply .skeleton class from globals.css)
<div className="aspect-square rounded-lg skeleton" />
<div className="h-4 skeleton rounded w-3/4" />
<div className="h-3 skeleton rounded w-1/3 mt-2" />

// Button loading state
<button disabled>
  <Loader2 className="w-4 h-4 animate-spin" />
  Loading…
</button>
```

Sections that fetch from Supabase (FeaturedProducts, GalleryTeaser, SpecialistsSection, TestimonialsSection) should:
- Return `null` if the DB has no data (section is invisible)
- Show skeleton placeholders during loading if using client-side fetch
- Use `Promise.allSettled` on the homepage page.tsx so one failure doesn't crash everything

---

## 14. Key TypeScript Types

```typescript
// types/index.ts

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  category: 'press-on' | 'kit' | 'custom' | 'service'
  base_price: number
  images: string[]
  is_available: boolean
  is_featured: boolean
  created_at: string
}

export interface CustomisationOption {
  id: string
  product_id: string
  option_type: 'size' | 'shape' | 'colour' | 'length'
  label: string
  price_modifier: number
}

export interface ProductWithOptions extends Product {
  options: CustomisationOption[]
}

export interface CartItem {
  product: Product
  selectedOptions: Record<string, string>
  quantity: number
  unitPrice: number
}

export interface Order {
  id: string
  order_number: string
  customer_name: string
  customer_phone: string
  items: CartItem[]
  total_price: number
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: string | null
  created_at: string
}

export interface Slot {
  id: string
  date: string
  start_time: string
  end_time: string
  is_available: boolean
  service_type: string | null
}

export interface Booking {
  id: string
  booking_reference: string
  customer_id: string
  customer_name: string
  customer_phone: string
  service_type: 'manicure' | 'pedicure' | 'wig_revamp' | 'wigging'
  slot_id: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: string | null
  created_at: string
}

export interface GalleryImage {
  id: string
  cloudinary_url: string
  cloudinary_public_id: string | null
  caption: string | null
  display_order: number
  created_at: string
}

export interface Specialist {
  id: string
  name: string
  role: string
  photo_url: string
  display_order: number
  created_at: string
}

export interface Testimonial {
  id: string
  customer_name: string
  location: string | null
  quote: string
  avatar_url: string | null
  is_visible: boolean
  display_order: number
  created_at: string
}

export interface Customer {
  id: string
  name: string
  email: string
  created_at: string
}

export interface OrderPayload {
  customer_name: string
  customer_phone: string
  items: CartItem[]
  total_price: number
}
```

---

## 15. Utility Functions

```typescript
// lib/utils.ts

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function formatPrice(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`
}

export function truncate(str: string, maxChars: number): string {
  if (str.length <= maxChars) return str
  return str.slice(0, maxChars).trimEnd() + '…'
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

export function generateSlug(str: string): string {
  return str.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function generateReference(prefix: string, count: number): string {
  return `${prefix}-${String(count + 1).padStart(5, '0')}`
}
// Usage: generateReference('LLN', orderCount) → 'LLN-00001'
// Usage: generateReference('LLX', bookingCount) → 'LLX-00001'
```