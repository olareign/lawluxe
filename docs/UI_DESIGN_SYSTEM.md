# Lawluxe Nails — UI Design System
**Version 4.0 — Updated after Phase 2B + 2C**

---

## 1. Design Philosophy

**Refined Luxury Editorial.** The UI must feel expensive, confident, and clean. Think premium Nigerian fashion brand meets international nail studio. Not minimal to the point of cold, but never busy or cluttered. Every element earns its place.

**Key principles:**
- Serif display font for all headings — signals luxury and tradition
- Gold used sparingly — only accents, prices, and key CTAs. Never as button backgrounds on light sections.
- Generous white space — sections breathe, content is never crowded
- Cream background (not white) — softer and warmer than pure white
- Navy for authority — buttons, dark sections, body text

---

## 2. Colour System

```
Navy       #1A1A2E   bg-brand-navy        — primary bg, main text, buttons
Navy Light #252540   bg-brand-navy-light  — hover on navy buttons
Gold       #C9A96E   text-brand-gold      — accents, prices, star icons, overlines
Gold Dark  #A8843E   text-brand-gold-dark — gold hover, gold text on light bg
Cream      #FAF8F5   bg-brand-cream       — main page background
Cream Dark #F0EDE8   bg-brand-cream-dark  — alternate section rows
White      #FFFFFF   bg-white             — cards, inputs, surfaces
Gray 100   #F5F4F1                        — skeleton loading
Gray 200   #E8E6E1                        — borders, dividers
Gray 300   #CCC9C2                        — subtle borders
Gray 400   #A8A49C   text-gray-400        — helper text, placeholders
Gray 500   #6B6A6A   text-gray-500        — secondary text, sub-copy
Gray 600   #4A4A4A   text-gray-600        — body text on white
```

### Colour Rules
- **Never** use gold as a button background on light (cream/white) sections
- **Never** use navy text on navy backgrounds
- Gold button backgrounds are ONLY used on dark (navy) sections
- Gray 500 is the default body text on cream/white
- Gray 400 is for placeholders, helper text, captions only

---

## 3. Typography

### Font Loading
```typescript
import { Playfair_Display, DM_Sans } from 'next/font/google'
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-display', display: 'swap', weight: ['400','500','600','700'] })
const dmSans   = DM_Sans({          subsets: ['latin'], variable: '--font-body',    display: 'swap', weight: ['300','400','500'] })
// Apply: <html className={`${playfair.variable} ${dmSans.variable}`}>
```

### Type Scale

| Class | Font | Size | Weight | Usage |
|---|---|---|---|---|
| `font-display text-6xl font-semibold` | Playfair | 60px | 600 | Hero headline (desktop) |
| `font-display text-5xl font-semibold` | Playfair | 48px | 600 | Hero headline (tablet) |
| `font-display text-4xl font-semibold` | Playfair | 36px | 600 | Hero headline (mobile), page h1 |
| `font-display text-3xl font-medium` | Playfair | 30px | 500 | Section headings |
| `font-display text-2xl font-medium` | Playfair | 24px | 500 | Sub-headings, card titles |
| `font-display text-xl font-medium` | Playfair | 20px | 500 | Admin section headings |
| `font-display text-lg font-medium` | Playfair | 18px | 500 | Feature titles |
| `font-display text-base font-medium` | Playfair | 16px | 500 | Product names, service names |
| `font-body text-lg leading-relaxed` | DM Sans | 18px | 400 | Hero sub-copy |
| `font-body text-base leading-relaxed` | DM Sans | 16px | 400 | Body paragraphs |
| `font-body text-sm` | DM Sans | 14px | 400 | UI text, card descriptions |
| `font-body text-xs` | DM Sans | 12px | 400 | Captions, badges, helper text |
| `font-body text-xs font-medium tracking-widest uppercase` | DM Sans | 12px | 500 | Section overlines |

### Rules
- `font-display` for ALL headings (h1–h4) and the brand logo/name
- `font-body` for ALL other text: paragraphs, labels, nav links, buttons, badges
- Overlines (small caps above section headings) always: `font-body text-xs font-medium tracking-widest uppercase text-brand-gold`

---

## 4. Spacing

| Token | Value | Usage |
|---|---|---|
| `p-4` | 16px | Card padding (mobile) |
| `p-5` | 20px | Card padding (featured cards) |
| `p-6` | 24px | Card padding (desktop), admin sections |
| `px-4 sm:px-6 lg:px-8` | variable | Standard horizontal page padding |
| `py-12` | 48px | Page header sections |
| `py-16` | 64px | Smaller homepage sections |
| `py-20` | 80px | Major homepage sections |
| `gap-4 md:gap-6` | 16–24px | Product/service grid gaps |
| `gap-12` | 48px | Two-column layout gap |
| `max-w-7xl mx-auto` | 1280px | Standard content container |
| `max-w-5xl mx-auto` | 1024px | Pricing page container |
| `max-w-4xl mx-auto` | 896px | Narrower content (pricing, about values) |
| `max-w-3xl mx-auto` | 768px | FAQ accordion container |

---

## 5. Shadows

```
shadow-sm        0 1px 3px rgba(26,26,46,0.06)      default card
shadow-md        0 4px 16px rgba(26,26,46,0.08)      elevated card, modals
shadow-hover     0 8px 24px rgba(26,26,46,0.12)      card on hover
shadow-gold-glow 0 0 0 3px rgba(201,169,110,0.25)    focused inputs
```

---

## 6. Border Radius

```
rounded-md   8px    buttons, inputs, small cards, time slots
rounded-lg   12px   product cards, images
rounded-xl   16px   modals, admin panels, service cards, FAQ items
rounded-2xl  24px   hero images, gallery teaser, booking summary card
rounded-full 9999px badges, pills, avatar circles, step indicators
```

---

## 7. Component Specs

### 7.1 Button — Three Variants

```typescript
// Primary — navy bg, cream text (light sections)
className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"

// Secondary — transparent, gold border
className="inline-flex items-center justify-center gap-2 rounded-md bg-transparent text-brand-navy font-body font-medium tracking-wide border border-brand-gold transition-all duration-150 hover:bg-brand-gold hover:text-brand-navy active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"

// Gold on dark — gold bg, navy text (use ONLY on navy section backgrounds)
className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-gold text-brand-navy font-body font-medium tracking-wide transition-all duration-150 hover:bg-brand-gold-dark active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"

// Ghost — no bg, no border
className="inline-flex items-center justify-center gap-2 rounded-md bg-transparent text-gray-500 font-body font-medium transition-colors duration-150 hover:text-brand-navy hover:bg-gray-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
```

Sizes: `px-4 py-2 text-xs` (sm) · `px-5 py-2.5 text-sm` (md-compact) · `px-6 py-3 text-sm` (md) · `px-8 py-4 text-base` (lg)

### 7.2 Input

```typescript
// Base input
className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow disabled:bg-gray-100 disabled:cursor-not-allowed"

// Error state (add to base)
"border-status-error focus:border-status-error"

// Textarea (same as input, add resize-none)
"resize-none"

// Label
className="block font-body text-sm font-medium text-brand-navy mb-1.5"

// Required asterisk
<span className="text-status-error ml-1" aria-hidden="true">*</span>

// Error message
className="mt-1.5 font-body text-xs text-status-error"

// Helper text
className="mt-1.5 font-body text-xs text-gray-400"
```

### 7.3 Badge

```typescript
// Base
className="inline-flex items-center px-3 py-1 rounded-full font-body text-xs font-medium tracking-wide uppercase"

// press-on: "bg-brand-cream text-brand-navy border border-gray-200"
// service:  "bg-brand-navy text-brand-cream"
// custom:   "bg-brand-gold/10 text-brand-gold-dark border border-brand-gold/30"
// kit:      "bg-gray-100 text-gray-600"
```

### 7.4 Product Card

Always square image (`aspect-square`), never portrait.

```typescript
// Wrapper
className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-150 hover:shadow-hover hover:-translate-y-1 group block"

// Image container
className="relative aspect-square overflow-hidden bg-gray-100"

// Image / placeholder
className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"

// Category badge — absolute top-left
className="absolute top-3 left-3"

// Content
className="p-4"

// Product name
className="font-display text-base font-medium text-brand-navy leading-tight line-clamp-2 mb-1"

// Price
className="font-display text-sm font-medium text-brand-gold"
```

### 7.5 Navbar (Updated — with More dropdown)

```typescript
// Root nav — fixed
className="fixed top-0 left-0 right-0 z-40 bg-brand-cream/95 backdrop-blur-md border-b border-gray-200 transition-shadow duration-150"
// On scroll: add "shadow-sm"

// Inner container
className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4"

// Logo
className="font-display text-xl font-semibold text-brand-navy tracking-tight flex-shrink-0"

// Desktop nav link (inactive)
className="px-3 py-1.5 rounded-md font-body text-sm font-medium text-gray-500 hover:text-brand-navy hover:bg-gray-50 transition-colors duration-150"

// Desktop nav link (active)
className="px-3 py-1.5 rounded-md font-body text-sm font-medium text-brand-navy bg-gray-100"

// "More" dropdown button (same as nav link)
// Renders a ChevronDown icon that rotates 180deg when open

// "More" dropdown panel
className="absolute top-full left-0 mt-1 w-44 bg-white rounded-xl border border-gray-200 shadow-md py-1 z-50"

// Dropdown item (inactive)
className="block px-4 py-2.5 font-body text-sm text-gray-500 hover:text-brand-navy hover:bg-gray-50 transition-colors duration-150"

// Dropdown item (active)
className="block px-4 py-2.5 font-body text-sm text-brand-navy font-medium bg-gray-50"

// Cart icon button
className="relative p-2 text-brand-navy hover:text-brand-gold transition-colors duration-150"

// Cart count badge
className="absolute -top-1 -right-1 w-4 h-4 bg-brand-gold text-brand-navy rounded-full text-[10px] font-medium flex items-center justify-center"

// Book Now CTA (desktop only)
className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-xs rounded-md bg-brand-navy text-brand-cream font-body font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light"

// Mobile drawer overlay
className="fixed inset-0 z-30 bg-brand-navy/60 lg:hidden"

// Mobile drawer panel
className="absolute top-16 left-0 right-0 bg-brand-cream border-b border-gray-200 px-6 py-4"

// Mobile drawer link (inactive)
className="block px-3 py-3 rounded-lg font-body text-base font-medium text-gray-600 hover:bg-gray-100 transition-colors duration-150"

// Mobile drawer link (active)
className="block px-3 py-3 rounded-lg font-body text-base font-medium bg-brand-navy text-brand-cream"
```

**Primary links (always visible desktop):** Shop · Services · Pricing · Gallery
**Secondary links (More dropdown / full drawer):** Reviews · FAQ · Location · About

### 7.6 Footer (Updated — 4 columns)

```typescript
// Root
className="bg-brand-navy text-brand-cream"

// Main grid — 4 columns
className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-2 md:grid-cols-4 gap-10"

// Column heading
className="font-body text-xs font-medium tracking-widest uppercase text-brand-cream/30 mb-5"

// Footer link
className="font-body text-sm text-brand-cream/60 hover:text-brand-gold transition-colors duration-150"

// Copyright bar
className="border-t border-white/10 py-6"
```

**Column 1 — Brand:** logo, tagline, Instagram + WhatsApp icons
**Column 2 — Services:** Shop · Services · Pricing · Gallery
**Column 3 — Info:** Book · Reviews · FAQ · Location · About
**Column 4 — Contact:** phone, WhatsApp button, address

### 7.7 Service Card (for /services page)

```typescript
// Wrapper
className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-hover transition-all duration-150 hover:-translate-y-1 flex flex-col"

// Image area
className="aspect-[16/7] overflow-hidden bg-gray-100"

// Content
className="p-6 flex flex-col flex-1"

// Title
className="font-display text-2xl font-medium text-brand-navy mb-2"

// Description
className="font-body text-sm text-gray-500 leading-relaxed mb-4 flex-1"

// Footer row (duration + price + CTA)
className="flex items-center justify-between pt-4 border-t border-gray-100"

// Duration
className="flex items-center gap-1.5 font-body text-xs text-gray-400"

// Starting price
className="font-display text-sm font-medium text-brand-gold"

// Book Now link
className="inline-flex items-center gap-1 font-body text-sm font-medium text-brand-navy hover:text-brand-gold transition-colors duration-150"
```

### 7.8 FAQ Accordion Item

```typescript
// Item wrapper
className="border border-gray-200 rounded-xl overflow-hidden bg-white"

// Question button
className="w-full flex items-center justify-between px-6 py-5 text-left transition-colors duration-150 hover:bg-gray-50"

// Question text
className="font-display text-base font-medium text-brand-navy pr-4"

// ChevronDown icon (rotates 180deg when open)
className="w-5 h-5 text-brand-gold flex-shrink-0 transition-transform duration-200"
// When open: add "rotate-180"

// Answer panel
className="px-6 pb-5 border-t border-gray-100"

// Answer text
className="font-body text-sm text-gray-500 leading-relaxed pt-4"
```

### 7.9 Slot Picker (Booking)

```typescript
// Date tabs scroll row
className="flex gap-2 overflow-x-auto pb-2 scrollbar-none mb-6"

// Date tab (unselected)
className="flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-xl border border-gray-200 cursor-pointer transition-all duration-150 hover:border-brand-gold text-brand-navy min-w-[64px]"

// Date tab (selected)
className="flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-xl border border-brand-gold bg-brand-navy text-brand-cream min-w-[64px]"

// Day label inside tab
className="font-body text-xs uppercase tracking-widest text-current"

// Date number inside tab
className="font-display text-xl font-medium text-current mt-0.5"

// Time slots grid
className="grid grid-cols-3 sm:grid-cols-4 gap-2"

// Time slot (available)
className="px-3 py-2.5 rounded-md border border-gray-200 text-center font-body text-sm text-gray-500 cursor-pointer transition-all duration-150 hover:border-brand-gold hover:text-brand-navy"

// Time slot (selected)
className="px-3 py-2.5 rounded-md border border-brand-gold bg-brand-gold/10 text-brand-navy font-medium"

// Time slot (unavailable)
className="px-3 py-2.5 rounded-md border border-gray-100 text-center font-body text-sm text-gray-300 cursor-not-allowed line-through bg-gray-50"
```

### 7.10 Booking Step Indicator

```typescript
// Step circle
className="w-7 h-7 rounded-full bg-brand-navy text-brand-cream flex items-center justify-center flex-shrink-0"
// Number inside: <span className="font-body text-xs font-medium">1</span>

// Step heading
className="font-display text-xl font-medium text-brand-navy"
```

### 7.11 Service Radio Card (Booking)

```typescript
// Unselected
className="p-4 rounded-xl border-2 border-gray-200 text-left transition-all duration-150 hover:border-brand-gold cursor-pointer"

// Selected
className="p-4 rounded-xl border-2 border-brand-gold bg-brand-gold/5 cursor-pointer"

// Service name inside
className="font-display text-base font-medium text-brand-navy"
```

### 7.12 Status Badges (Orders + Bookings)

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

### 7.13 Admin Sidebar

```typescript
// Root
className="fixed left-0 top-0 h-full w-64 bg-brand-navy flex flex-col z-30"

// Logo area
className="px-6 py-5 border-b border-white/10"

// Nav item (inactive)
className="mx-3 px-3 py-2.5 rounded-md flex items-center gap-3 font-body text-sm font-medium text-brand-cream/60 cursor-pointer transition-colors duration-150 hover:text-brand-cream hover:bg-white/5"

// Nav item (active)
className="mx-3 px-3 py-2.5 rounded-md flex items-center gap-3 font-body text-sm font-medium text-brand-navy bg-brand-gold cursor-pointer"

// Logout area
className="mt-auto px-6 py-5 border-t border-white/10"
```

### 7.14 WhatsApp Button

Always use the inline SVG WhatsApp logo (not Lucide — Lucide has no WhatsApp icon).

```typescript
className="w-full flex items-center justify-center gap-3 px-8 py-4 rounded-md bg-[#25D366] text-white font-body text-base font-medium transition-all duration-150 hover:bg-[#1DA851] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
```

```tsx
<svg viewBox="0 0 24 24" className="w-5 h-5 fill-current flex-shrink-0" aria-hidden="true">
  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
</svg>
```

---

## 8. Page Layouts

### 8.1 Standard Public Page Header

Used on: /services, /reviews, /faq, /location, /pricing, /gallery, /about, /shop, /booking

```
py-12 lg:py-16 bg-white border-b border-gray-200
  max-w-7xl px-4 sm:px-6 lg:px-8 text-center (or text-left for /booking)
    overline (gold)
    h1 (display, 4xl–5xl)
    sub-copy (body, gray-500, max-w-xl mx-auto)
```

### 8.2 Homepage Sections

```
NAVBAR (fixed h-16)
─────────────────────────────────────
HERO (pt-28 pb-16, bg-brand-cream)
  2-col: headline+CTAs+stars LEFT | real nail photo + mini product card RIGHT
─────────────────────────────────────
FEATURES STRIP (py-12, bg-brand-navy)
  3-col with dividers, icon circles, title, description
─────────────────────────────────────
ABOUT (py-20, bg-brand-cream, overflow-hidden)
  2-col: CollageImageBlock LEFT | overline+heading+copy+CTA RIGHT
─────────────────────────────────────
SERVICES (py-16, bg-white)
  centred overline+heading | 4-col compact cards (2-col mobile)
─────────────────────────────────────
PRICE GUIDE (py-16, bg-brand-cream)
  centred overline+heading | 2-col with thumbnail photos + price rows
─────────────────────────────────────
FEATURED PRODUCTS (py-16, bg-white)
  overline+heading LEFT | "View All" RIGHT | 3-col product grid
  Hidden if no products in DB
─────────────────────────────────────
GALLERY TEASER (py-16, bg-brand-cream)
  2-col: overline+heading+copy+CTA LEFT | single large photo RIGHT
─────────────────────────────────────
SPECIALISTS (py-16 lg:py-20, bg-white)
  centred overline+heading+sub | 3-col specialist cards
  Always shows — fallback portraits if DB empty
─────────────────────────────────────
TESTIMONIALS (py-16 lg:py-20, bg-brand-cream)
  centred overline+heading | 3-col testimonial cards
  Always shows — fallback quotes if DB empty
─────────────────────────────────────
FOOTER (bg-brand-navy)
```

### 8.3 Shop Page

```
NAVBAR
PAGE HEADER (bg-white, border-b)
STICKY CATEGORY FILTER (top-[64px], bg-brand-cream/95, border-b)
  pill tabs: All · Press-On · Kits · Custom
PRODUCT GRID (py-12)
  4-col lg, 3-col md, 2-col default
  Empty state centred if no products
FOOTER
```

### 8.4 Product Detail Page

```
NAVBAR
BREADCRUMB (Home / Shop / Product Name)
2-COL [55% | 45%] — stacks below md
  Left:  main image (aspect-[4/5]) + thumbnail row (4-col)
  Right: (sticky top-24)
         category badge
         h1 product name
         price (gold, display, 2xl)
         CustomisationPicker (option pills + dynamic total)
         Add to Cart button
         description (below divider)
RELATED PRODUCTS (grid, 4-col lg, 3-col md, 2-col default)
FOOTER
```

### 8.5 Cart Page

```
NAVBAR
2-COL [flex-1 | 380px sticky] — stacks below lg
  Left: cart items list
  Right: Order Summary card
    subtotal
    Name input (required)
    Phone input (required)
    WhatsApp button
    reassurance text
  Empty state: icon + "Your cart is empty" + Browse Shop button
FOOTER
```

### 8.6 Booking Page (Login Required)

```
NAVBAR
PAGE HEADER (text-left, shows logged-in email)
2-COL [flex-1 | 320px sticky] — stacks below lg
  Left form (scrolls):
    Step 1: service radio cards (2-col grid)
    Step 2: SlotPicker (date tabs + time grid)
    Step 3: name, phone, notes textarea
  Right sticky:
    Booking Summary card
      service / date / time / name rows
      Confirm Booking button
      reassurance text
SUCCESS SCREEN (replaces form):
  check circle + h2 "Booking Confirmed!"
  LLX-XXXXX reference (gold, display)
  WhatsApp shortcut button
FOOTER
```

### 8.7 Services Page

```
NAVBAR
PAGE HEADER
2-COL GRID of service cards (stacks on mobile)
  Each card: image (16/7 ratio) + content (name, description, duration, price, Book Now)
BOTTOM CTA (centred)
FOOTER
```

### 8.8 FAQ Page

```
NAVBAR
PAGE HEADER
max-w-3xl centred:
  Grouped accordion by category (general / booking / products / pricing)
  "Still have a question?" card with WhatsApp CTA
FOOTER
```

### 8.9 Location Page

```
NAVBAR
PAGE HEADER
2-COL [Google Maps iframe LEFT | Contact details RIGHT] — stacks below lg
  Left: rounded-2xl iframe embed (min-h-[400px])
  Right (space-y-8):
    Address card (MapPin icon)
    Contact card (Phone icon + WhatsApp button)
    Opening Hours card (Clock icon + day/hours rows)
FOOTER
```

### 8.10 Pricing Page

```
NAVBAR
PAGE HEADER
max-w-5xl centred:
  One card per category (Manicure / Pedicure / Wig Revamp / Wigging)
  Card header: category name on cream bg
  Price rows: name (+ optional description + duration) LEFT | price RIGHT
DARK BOTTOM CTA (Book an Appointment)
FOOTER
```

### 8.11 Auth Pages (Login / Register)

```
(No Navbar/Footer — auth layout)
CENTRED CARD (max-w-md, bg-white, rounded-2xl, shadow-md, p-8)
  Brand name (display, 2xl, link to /)
  Subtitle (body, gray-400)
  [Success/error banner if applicable]
  Form fields
  Submit button (primary, full width)
  Link to other auth page
```

### 8.12 Admin Shell

```
SIDEBAR (fixed, w-64, bg-brand-navy)
  Logo area
  Nav items with Lucide icons (12 total)
  Logout at bottom
MAIN CONTENT (ml-64)
  TOPBAR (h-16, bg-white, border-b) — page title
  PAGE CONTENT (p-6 lg:p-8, bg-gray-100)
    Content on bg-white rounded-lg cards
```

---

## 9. Responsive Breakpoints

| Breakpoint | Token | Min-width | Key behaviour |
|---|---|---|---|
| Mobile | (default) | 0 | Single column, hamburger nav, stacked layouts |
| Small | `sm:` | 640px | 2-col grids, time slot 4-col |
| Medium | `md:` | 768px | 3-col grids, side-by-side layouts, 4-col footer |
| Large | `lg:` | 1024px | Desktop nav (More dropdown), sidebar, 4-col products |

### Key Responsive Rules
- Navbar: hamburger + mobile drawer below `lg:`, full nav above
- Admin sidebar: only visible above `lg:` (drawer on mobile in Phase 4)
- Cart, Booking two-col layouts: stack below `lg:`
- Product detail two-col: stacks below `md:`
- Product grids: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`
- Service cards (/services): `grid-cols-1 md:grid-cols-2`
- Hero text: `text-4xl md:text-5xl lg:text-6xl`

---

## 10. Accessibility

- Every `<img>` needs descriptive `alt`; decorative images: `alt=""`
- Every `<input>` linked to `<label>` via `htmlFor` + `id`
- Required fields: `aria-required="true"` + visual `*`
- Icon-only buttons: `aria-label`
- Error messages: `role="alert"`
- Cart count badge included in aria-label: `aria-label="View cart, 3 items"`
- Accordion buttons: `aria-expanded={open}`
- Map iframes: `title="..."`
- All interactive elements keyboard-navigable

---

## 11. Image Strategy

**Phase 1–4:** Use `<img>` tags with Unsplash fallback URLs from `lib/images.ts`. No broken `<img>` tags pointing to non-existent local files.

**For Cloudinary images** (products, gallery, specialists from DB):
- Use `<img src={cloudinaryUrl} className="w-full h-full object-cover" />`
- Or `<Image>` from `next/image` — Cloudinary domain registered in `next.config.ts`

**Phase 5 (real content):** Admin uploads photos via admin panel → Cloudinary URLs in DB → fallback pattern replaced automatically.

**Fallback pattern:**
```typescript
// Always: DB value first, fallback second
const src = item.image_url ?? IMAGES.fallbackKey
```

---

## 12. Animation — Minimal

Luxury brands don't bounce or fly. Keep it subtle.

```typescript
// Page entry (hero left column only)
className="animate-fade-in-up"

// All hover transitions
"transition-all duration-150"    // buttons, links, interactive
"transition-shadow duration-150" // cards on hover
"transition-colors duration-150" // nav links, text colour changes

// Image zoom on card hover (group pattern)
"transition-transform duration-300 group-hover:scale-105"

// Accordion chevron rotation
"transition-transform duration-200"

// Dropdown open/close
"transition-transform duration-150" // on ChevronDown
```

Never animate layout properties (width, height, top, left). Only `transform` and `opacity`.

---

## 13. Loading & Empty States

```typescript
// Skeleton shimmer (use .skeleton CSS class from globals.css)
<div className="aspect-square rounded-lg skeleton" />
<div className="h-4 rounded skeleton w-3/4 mt-2" />

// Button loading state
<button disabled>
  <Loader2 className="w-4 h-4 animate-spin" />
  Loading…
</button>

// Empty state (gallery, bookings, no products etc.)
<div className="text-center py-24">
  <span className="text-5xl mb-4 block" aria-hidden="true">💅</span>
  <p className="font-display text-xl text-brand-navy mb-2">Heading</p>
  <p className="font-body text-sm text-gray-400">Sub-message</p>
</div>
```

**Rules:**
- Sections that fetch from Supabase and can be empty:
  - FeaturedProducts → `return null` if empty (section invisible)
  - GalleryTeaser → show skeleton grid if empty (never invisible)
  - SpecialistsSection → show fallback data (never invisible after Phase 2B)
  - TestimonialsSection → show fallback data (never invisible after Phase 2B)
  - Gallery page → empty state message
  - Services page → empty state message (seeded so never actually empty)

---

## 14. Key TypeScript Interfaces

```typescript
// types/index.ts — complete list

// Phase 1
export interface Product { id: string; name: string; slug: string; description: string | null; category: 'press-on'|'kit'|'custom'|'service'; base_price: number; images: string[]; is_available: boolean; is_featured: boolean; created_at: string }
export interface CustomisationOption { id: string; product_id: string; option_type: 'size'|'shape'|'colour'|'length'; label: string; price_modifier: number }
export interface ProductWithOptions extends Product { options: CustomisationOption[] }
export interface CartItem { product: Product; selectedOptions: Record<string, string>; quantity: number; unitPrice: number }
export interface OrderPayload { customer_name: string; customer_phone: string; items: CartItem[]; total_price: number }
export interface Order { id: string; order_number: string; customer_name: string; customer_phone: string; items: CartItem[]; total_price: number; status: 'pending'|'confirmed'|'completed'|'cancelled'; notes: string | null; created_at: string }
export interface Slot { id: string; date: string; start_time: string; end_time: string; is_available: boolean; service_type: string | null }
export interface Booking { id: string; booking_reference: string; customer_id: string; customer_name: string; customer_phone: string; service_type: 'manicure'|'pedicure'|'wig_revamp'|'wigging'; slot_id: string; status: 'pending'|'confirmed'|'completed'|'cancelled'; notes: string | null; created_at: string }
export interface GalleryImage { id: string; cloudinary_url: string; cloudinary_public_id: string | null; caption: string | null; display_order: number; created_at: string }
export interface Specialist { id: string; name: string; role: string; photo_url: string; display_order: number; created_at: string }
export interface Testimonial { id: string; customer_name: string; location: string | null; quote: string; avatar_url: string | null; is_visible: boolean; display_order: number; created_at: string }
export interface Customer { id: string; name: string; email: string; created_at: string }

// Phase 2C
export interface Service { id: string; name: string; description: string; duration: string | null; starting_price: number | null; image_url: string | null; icon: string; is_visible: boolean; display_order: number; created_at: string }
export interface FAQ { id: string; question: string; answer: string; category: string; is_visible: boolean; display_order: number; created_at: string }
export interface ServicePrice { id: string; category: string; name: string; price: number; description: string | null; duration: string | null; is_visible: boolean; display_order: number; created_at: string }
export interface OpeningHour { day: string; hours: string }
export interface LocationSettings { id: string; business_name: string; address_line1: string; address_line2: string | null; city: string; state: string; country: string; phone: string; whatsapp: string; email: string | null; google_maps_embed_url: string | null; opening_hours: OpeningHour[]; created_at: string }
```