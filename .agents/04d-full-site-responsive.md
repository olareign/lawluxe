# Lawluxe Nails — Full Site Responsive Audit & Fix
# All Public Pages + Auth Pages

---

## YOUR ROLE

You are doing a complete responsive audit and fix of every public-facing page in the Lawluxe Nails site. Every page must work correctly at three screen widths:

- **Mobile:** 375px (iPhone SE)
- **Tablet:** 768px (iPad)
- **Desktop:** 1280px (standard laptop)

You will open each file, identify every responsive issue, and fix it. You do not add new features. You only fix layout, spacing, overflow, text sizing, and grid breakpoints.

**Do not touch** `app/admin/`, `components/admin/`, `tailwind.config.ts`, `globals.css`, or `next.config.ts`.

---

## ABSOLUTE RULES

1. **Never use `@apply` in CSS** — all Tailwind in JSX `className` props
2. **Never remove existing functionality** — only fix visual/layout issues
3. **`pnpm tsc --noEmit` after all tasks** — fix every TypeScript error
4. **Test at 375px, 768px, and 1280px** using browser DevTools after every section
5. **No horizontal overflow** — if any element causes a scrollbar at 375px, fix it

---

## RESPONSIVE REFERENCE — BREAKPOINTS

```
Mobile    (default)  0–639px    single column, stacked, hamburger nav
Small     sm:        640px+     2-col grids start, time slots go 4-col
Medium    md:        768px+     3-col grids, side-by-side two-col layouts
Large     lg:        1024px+    desktop nav, 4-col products, full sidebar
```

**Key rules from the design system:**
- Product grids: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`
- Service cards: `grid-cols-1 md:grid-cols-2`
- Hero text: `text-4xl md:text-5xl lg:text-6xl`
- Two-col page layouts (cart, booking, about, location): stack below `lg:`
- Footer: `grid-cols-2 md:grid-cols-4`
- All section padding: `px-4 sm:px-6 lg:px-8`

---

## SECTION 1 — Navbar (`components/layout/Navbar.tsx`)

The navbar is the most important component — it appears on every public page.

### Issues to fix:

**1.1 — Logo truncation on mobile**
On very small screens (320px) the logo "Lawluxe Nails" and the right-side actions can overlap. Ensure:
```typescript
// Logo — add min-w-0 and truncate protection
className="font-display text-xl font-semibold text-brand-navy tracking-tight flex-shrink-0"
// Already has flex-shrink-0 — verify this is present. If not, add it.
```

**1.2 — Cart count badge overflow**
The cart badge uses absolute positioning. Verify it doesn't clip on mobile:
```typescript
className="absolute -top-1 -right-1 w-4 h-4 bg-brand-gold text-brand-navy rounded-full text-[10px] font-medium flex items-center justify-center"
```

**1.3 — Mobile drawer full-width**
The mobile drawer panel must be full-width (`left-0 right-0`) not capped:
```typescript
// Drawer panel — verify it has left-0 right-0
className="absolute top-16 left-0 right-0 bg-brand-cream border-b border-gray-200 px-6 py-4"
```

**1.4 — Mobile drawer links tap targets**
Each mobile nav link must have at least 48px tap height. Verify:
```typescript
className="block px-3 py-3 rounded-lg font-body text-base font-medium ..."
// py-3 = 24px padding top + bottom + 24px line height ≈ 48px total. This is correct.
```

**1.5 — "More" dropdown on mobile**
The More dropdown only shows on desktop (`hidden lg:flex`). Verify the dropdown itself has `z-50` and doesn't clip below the viewport on short pages.

After all fixes, open DevTools at 375px and confirm:
- Logo visible, not overlapping cart icon
- Hamburger visible on the right
- Drawer opens full-width, all links tappable
- Cart badge doesn't clip

---

## SECTION 2 — Footer (`components/layout/Footer.tsx`)

### Issues to fix:

**2.1 — Grid columns on mobile**
Footer must use `grid-cols-2` on mobile, not single column or 4-column:
```typescript
// Footer main grid
className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-2 md:grid-cols-4 gap-10"
```
On 375px this gives 2 columns side by side — Brand + Services on row 1, Info + Contact on row 2.

**2.2 — Copyright bar stacks on mobile**
```typescript
// Copyright bar inner
className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2"
```
Verify `flex-col sm:flex-row` — on mobile the two copyright lines stack, on sm+ they go side by side.

**2.3 — Footer link spacing**
Links must have enough vertical spacing on mobile:
```typescript
className="space-y-3"  // 12px gap between links — correct
```

After fixes, at 375px:
- 2-col grid visible (Brand | Services on top, Info | Contact on bottom)
- No text overflow
- Copyright bar stacks vertically

---

## SECTION 3 — Homepage (`app/(public)/page.tsx` + all `components/home/`)

### 3.1 — HeroSection (`components/home/HeroSection.tsx`)

**Issues to fix:**

- Headline text must scale: `text-4xl md:text-5xl lg:text-6xl`
- On mobile, right column (photo + mini card) should appear BELOW the text column
- Mini product card must be `max-w-full sm:max-w-[220px]` — currently `max-w-[220px]` clips on small screens
- CTA buttons must wrap on very small screens:

```typescript
// CTA button row
className="flex items-center gap-3 flex-wrap mb-8"
// flex-wrap is already correct — verify it's present
```

- Hero section top padding must account for fixed navbar:
```typescript
className="pt-28 pb-16 bg-brand-cream"
// pt-28 = 112px, covers the 64px navbar + breathing room
```

Full fixed version of the grid:
```typescript
// Hero grid — stacks on mobile, side by side on lg+
className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start"
```

### 3.2 — FeaturesStrip (`components/home/FeaturesStrip.tsx`)

```typescript
// Features grid — stacks on mobile
className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-white/10"
```
On mobile, dividers must be removed (`md:divide-x` only applies at md+). Verify this is correct.

Each feature block padding:
```typescript
className="flex flex-col items-center text-center px-8 py-2"
// Add pb-6 md:pb-2 so stacked items on mobile have bottom breathing room
```

Fix to:
```typescript
className="flex flex-col items-center text-center px-8 pb-6 md:pb-2"
```

### 3.3 — AboutSection (`components/home/AboutSection.tsx`)

```typescript
// About grid — stacks on mobile
className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center"
```
Verify `grid-cols-1 lg:grid-cols-2`. On mobile the CollageImageBlock appears ABOVE the text.

The `CollageImageBlock` itself uses absolute positioning for the two overlapping images. On mobile `h-[480px] md:h-[540px]` is correct — verify this is set.

### 3.4 — ServicesSection (`components/home/ServicesSection.tsx`)

```typescript
// Services grid — 2-col on mobile, 4-col on md+
className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6"
```
Verify `grid-cols-2` not `grid-cols-4` on default. On 375px, 2 service cards per row is correct.

### 3.5 — PricingTable (`components/home/PricingTable.tsx`)

```typescript
// Pricing grid — stacks on mobile
className="grid grid-cols-1 md:grid-cols-2 gap-10"
```
Verify `grid-cols-1 md:grid-cols-2`. On mobile both Manicure and Pedicure stack vertically.

Price rows must not overflow. Each row:
```typescript
className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-b-0"
```
Service name may be long on mobile — add `min-w-0` and truncation:
```typescript
// Service name cell
<span className="font-body text-sm text-gray-600 min-w-0 mr-3">{item.name}</span>
// Price cell — flex-shrink-0 to prevent price from wrapping
<span className="font-display text-sm font-medium text-brand-navy flex-shrink-0">{formatPrice(item.price)}</span>
```

### 3.6 — FeaturedProducts (`components/home/FeaturedProducts.tsx`)

```typescript
// Products grid — 2 col mobile, 3 col desktop
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
```
Verify `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`.

Product name must not overflow card width:
```typescript
className="font-display text-base font-medium text-brand-navy leading-tight line-clamp-2 mb-1"
// line-clamp-2 is correct — verify it's present
```

### 3.7 — GalleryTeaser (`components/home/GalleryTeaser.tsx`)

```typescript
// Gallery teaser grid — stacks on mobile (text top, photo bottom on mobile)
className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
```
On mobile the text column appears first, then the photo. This is the correct reading order.

Photo container responsive ratio:
```typescript
// Photo — 4/3 ratio on all screens
className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-md"
```

### 3.8 — SpecialistsSection (`components/home/SpecialistsSection.tsx`)

```typescript
// Specialists grid
className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8"
```
Verify `grid-cols-1 sm:grid-cols-2 md:grid-cols-3` — on 375px, one specialist per row.

### 3.9 — TestimonialsSection (`components/home/TestimonialsSection.tsx`)

```typescript
// Testimonials grid
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
```
On mobile, one card per row. Verify this.

Each TestimonialCard quote text must be clamped:
```typescript
// In TestimonialCard.tsx
className="font-body text-sm text-brand-navy leading-relaxed italic line-clamp-4 flex-1"
// line-clamp-4 prevents cards from being very different heights on mobile
```

---

## SECTION 4 — Shop Pages

### 4.1 — Shop listing (`app/(public)/shop/page.tsx`)

**Page header** — centred text scales correctly:
```typescript
className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4"
```

**CategoryFilter** — sticky filter below navbar at `top-[64px]`:
```typescript
// Category filter container
className="sticky top-[64px] bg-brand-cream/95 backdrop-blur-md z-30 py-3 border-b border-gray-200"
```
Filter pills must scroll horizontally on mobile (not wrap):
```typescript
// Pills row
className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto scrollbar-none"
// Each pill must have flex-shrink-0
className="flex-shrink-0 px-5 py-2 rounded-full font-body text-sm font-medium ..."
```

**Product grid:**
```typescript
className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
```
Verify `grid-cols-2` on default — 2 product cards on 375px is correct.

### 4.2 — Product detail (`app/(public)/shop/[slug]/page.tsx`)

**Layout grid stacks below md:**
```typescript
className="grid grid-cols-1 md:grid-cols-[55%_45%] gap-12 items-start"
```
On mobile: image above, details below.

**Breadcrumb truncation** — on small screens the product name can overflow:
```typescript
// Breadcrumb container
className="font-body text-sm text-gray-400 flex items-center flex-wrap gap-1"
// Replace the static / separators with flex-wrapped spans
```

Replace the breadcrumb with a flex-wrap version:
```typescript
<nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4" aria-label="Breadcrumb">
  <ol className="flex items-center flex-wrap gap-1 font-body text-sm text-gray-400">
    <li><Link href="/" className="hover:text-brand-navy transition-colors duration-150">Home</Link></li>
    <li aria-hidden="true">/</li>
    <li><Link href="/shop" className="hover:text-brand-navy transition-colors duration-150">Shop</Link></li>
    <li aria-hidden="true">/</li>
    <li className="text-brand-navy truncate max-w-[160px] sm:max-w-none">{product.name}</li>
  </ol>
</nav>
```

**Thumbnail row** — 4 thumbnails in a row, scrollable on mobile:
```typescript
// Thumbnail grid
className="grid grid-cols-4 gap-3 mt-3"
// Each thumbnail
className="relative aspect-square rounded-md overflow-hidden bg-gray-100"
```
If thumbnails overflow on mobile (each being 25% width), add `overflow-x-auto` to the wrapper and `min-w-[60px]` to each thumbnail.

**CustomisationPicker** — option pills must wrap on mobile:
```typescript
className="flex flex-wrap gap-2"
// Already has flex-wrap — verify it's present on the pills container
```

**Related products grid:**
```typescript
className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
```

---

## SECTION 5 — Cart (`app/(public)/cart/page.tsx`)

**Main grid stacks below lg:**
```typescript
className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 items-start"
```

**Order summary card** — on mobile it must NOT be sticky (sticky only on desktop):
```typescript
// Current — sticky on all screens
className="sticky top-[80px]"

// Fix — sticky only on lg+
className="lg:sticky lg:top-[80px]"
```

**CartItem component** (`components/cart/CartItem.tsx`):

The cart item layout is a flex row: thumbnail + content + price. On very small screens (320px) this can be tight.

```typescript
// CartItem wrapper
className="flex gap-4 py-5 border-b border-gray-200 last:border-b-0"
```

Product name must not overflow:
```typescript
className="font-display text-base font-medium text-brand-navy leading-tight line-clamp-2"
// Add line-clamp-2 if missing
```

Price must be flex-shrink-0:
```typescript
// Price — rightmost column
className="font-display text-base font-medium text-brand-navy flex-shrink-0 ml-2"
```

**WhatsApp button** must be full width:
```typescript
className="w-full flex items-center justify-center gap-3 ..."
// w-full — verify this is present
```

---

## SECTION 6 — Booking (`app/(public)/booking/page.tsx` + components)

**Main grid stacks below lg:**
```typescript
className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12 items-start"
```

**Sticky summary card — desktop only:**
```typescript
// Fix — sticky only on lg+
className="lg:sticky lg:top-24"
```

**Service radio cards — 2 columns on all screens except very small:**
```typescript
className="grid grid-cols-1 sm:grid-cols-2 gap-3"
```

**SlotPicker** (`components/booking/SlotPicker.tsx`):

Date tabs row is already scrollable (`overflow-x-auto scrollbar-none`). Verify.

Time slots grid:
```typescript
className="grid grid-cols-3 sm:grid-cols-4 gap-2"
// 3-col on mobile, 4-col on sm+ — correct
```

**Booking summary card** — on mobile it appears BELOW the form (not sticky). On mobile, add a sticky CTA bar at the bottom of the screen instead. Update `BookingForm.tsx`:

```typescript
// In BookingForm.tsx — mobile sticky CTA at bottom
// Add below the main form content, before the closing div

{/* Mobile sticky CTA — only shows on small screens */}
<div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-20">
  <button
    onClick={handleSubmit}
    disabled={loading}
    className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
  >
    {loading ? 'Confirming…' : 'Confirm Booking'}
  </button>
</div>

{/* Add bottom padding on mobile so content doesn't hide behind sticky CTA */}
// Wrap the main form content in:
<div className="pb-20 lg:pb-0">
  {/* form steps */}
</div>
```

---

## SECTION 7 — Gallery (`app/(public)/gallery/page.tsx`)

**Gallery page header** scales correctly — verify:
```typescript
className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4"
```

**GalleryGrid** (`components/gallery/GalleryGrid.tsx`):

CSS columns masonry must be responsive:
```typescript
className="columns-2 md:columns-3 gap-3 space-y-3"
// 2 columns on mobile (375px), 3 columns on md+ — correct
```

Each image item must use `break-inside-avoid`:
```typescript
className="relative break-inside-avoid rounded-xl overflow-hidden cursor-pointer group"
```

**Bottom dark CTA section** — button must be full width on mobile:
```typescript
// CTA button
className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-brand-gold text-brand-navy font-body text-sm font-medium ..."
// On mobile this should be full-width
```

Fix:
```typescript
className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-brand-gold text-brand-navy font-body text-sm font-medium tracking-wide transition-all duration-150 hover:bg-brand-gold-dark active:scale-[0.98] w-full sm:w-auto"
```

---

## SECTION 8 — About (`app/(public)/about/page.tsx`)

**Brand story grid** stacks on mobile:
```typescript
className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center"
```
CollageImageBlock appears above text on mobile. Verify.

**Services grid** — 2 columns on mobile:
```typescript
className="grid grid-cols-2 md:grid-cols-4 gap-5"
```

**Specialists grid** (if rendered):
```typescript
className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8"
```

**Values grid** — stacks on mobile:
```typescript
className="grid grid-cols-1 md:grid-cols-3 gap-8"
```

**Dark CTA buttons** — stack on very small screens:
```typescript
className="flex items-center justify-center gap-4 flex-wrap"
// Each button should be full-width on mobile:
```

Fix each CTA button:
```typescript
className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-brand-gold text-brand-navy font-body text-sm font-medium tracking-wide transition-all duration-150 hover:bg-brand-gold-dark active:scale-[0.98] w-full sm:w-auto"
```

---

## SECTION 9 — Services (`app/(public)/services/page.tsx`)

**Service cards grid** — 1 col mobile, 2 col tablet+:
```typescript
className="grid grid-cols-1 md:grid-cols-2 gap-8"
```

Each service card's image ratio:
```typescript
className="aspect-[16/7] overflow-hidden bg-gray-100"
// On mobile this 16/7 ratio is wide and short — correct
```

Card content padding on mobile:
```typescript
className="p-6 flex flex-col flex-1"
// p-6 on mobile is fine
```

Card footer row must not overflow on mobile:
```typescript
className="flex items-center justify-between pt-4 border-t border-gray-100 flex-wrap gap-2"
// Add flex-wrap gap-2 so duration + price + CTA wrap if needed
```

**Bottom CTA** — full width on mobile:
```typescript
className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-brand-navy text-brand-cream ... w-full sm:w-auto"
```

---

## SECTION 10 — Reviews (`app/(public)/reviews/page.tsx`)

**Page header** — standard, verify text scales:
```typescript
className="font-display text-4xl lg:text-5xl font-semibold text-brand-navy mb-4"
```

**Testimonial cards grid:**
```typescript
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
```
On 375px: 1 card per row. Verify `grid-cols-1` on default.

---

## SECTION 11 — FAQ (`app/(public)/faq/page.tsx` + `components/faq/FaqAccordion.tsx`)

**Page is max-w-3xl centred** — this naturally handles mobile well. Verify:
```typescript
className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
```

**FaqAccordion items** — question text must not overflow on mobile:
```typescript
// Question text
className="font-display text-base font-medium text-brand-navy pr-4"
// pr-4 gives space for the chevron — correct
```

The accordion wrapper:
```typescript
className="border border-gray-200 rounded-xl overflow-hidden bg-white"
// overflow-hidden prevents border-radius clipping
```

**"Still have a question?" card** — WhatsApp button full-width on mobile:
```typescript
className="inline-flex items-center justify-center gap-3 px-6 py-3 rounded-md bg-[#25D366] text-white ... w-full sm:w-auto"
```

---

## SECTION 12 — Location (`app/(public)/location/page.tsx`)

**Main grid stacks on mobile:**
```typescript
className="grid grid-cols-1 lg:grid-cols-2 gap-10"
```
On mobile: map on top, cards below. Verify `grid-cols-1 lg:grid-cols-2`.

**Map iframe on mobile** — must have a minimum height so it doesn't collapse:
```typescript
className="rounded-2xl overflow-hidden shadow-sm border border-gray-200 aspect-[4/3] lg:aspect-auto lg:min-h-[500px]"
```
At 375px with `aspect-[4/3]`: width = 343px, height = ~257px — visible and usable.

**Contact cards** — each card uses `flex items-start gap-4`. On very small screens the icon circle + content might be tight. Verify icon circle stays visible:
```typescript
className="w-10 h-10 rounded-full bg-brand-navy flex items-center justify-center flex-shrink-0"
// flex-shrink-0 prevents icon from collapsing
```

**Opening hours rows** — day name + hours side by side, must not overflow:
```typescript
className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-b-0"
// Day name
className="font-body text-sm font-medium text-brand-navy"
// Hours value
className={`font-body text-sm flex-shrink-0 ml-4 ${h.hours === 'Closed' ? 'text-red-400' : 'text-gray-500'}`}
// Add flex-shrink-0 ml-4 to hours so it doesn't wrap
```

**WhatsApp button** in contact card — full width on mobile:
```typescript
className="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-md bg-[#25D366] text-white font-body text-xs font-medium ... w-full sm:w-auto justify-center sm:justify-start"
```

---

## SECTION 13 — Pricing (`app/(public)/pricing/page.tsx`)

**Page is max-w-5xl centred** — verify:
```typescript
className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16"
```

**Price rows** — name + price side by side, must not overflow:
```typescript
// Row wrapper
className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors duration-150"
// Name cell — allow it to shrink
<div className="flex-1 min-w-0 mr-4">
  <p className="font-body text-sm font-medium text-brand-navy truncate">{item.name}</p>
  {item.description && (
    <p className="font-body text-xs text-gray-400 mt-0.5 truncate">{item.description}</p>
  )}
  {item.duration && (
    <div className="flex items-center gap-1 mt-1">
      <Clock className="w-3 h-3 text-gray-400 flex-shrink-0" />
      <span className="font-body text-xs text-gray-400">{item.duration}</span>
    </div>
  )}
</div>
// Price — must not wrap or shrink
<span className="font-display text-base font-medium text-brand-navy flex-shrink-0">
  {formatPrice(item.price)}
</span>
```

**Dark CTA button** — full width on mobile:
```typescript
className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-md bg-brand-gold text-brand-navy font-body text-sm font-medium tracking-wide ... w-full sm:w-auto"
```

---

## SECTION 14 — Auth Pages (Login + Register)

Both pages use the auth layout which is already centred. The card is `max-w-md w-full` which handles mobile correctly (becomes full-width below 448px with `px-4` padding on the layout).

**Login card padding on mobile** — `p-8` = 32px. On 375px this means 32px horizontal padding inside the card, making inputs only `375 - 32 - 32 - 32 - 32 = 247px` wide. That's fine.

**Input fields** — already `w-full`, no changes needed.

**Submit button** — already `w-full`, no changes needed.

**"Lawluxe Nails" logo link** — must be centred on all screens:
```typescript
className="font-display text-2xl font-semibold text-brand-navy tracking-tight"
// Parent div is text-center — verify
```

Only fix needed: ensure the card itself has `mx-4` padding on very small screens to prevent edge-touching:

The auth layout already has `px-4` which creates the 16px safe margin on mobile. Verify:
```typescript
// app/(auth)/layout.tsx
className="min-h-screen bg-brand-cream flex items-center justify-center px-4 py-12"
// px-4 — correct, card won't touch screen edges
```

---

## SECTION 15 — Shared Components

### 15.1 — TestimonialCard (`components/shared/TestimonialCard.tsx`)

```typescript
// Card wrapper — fixed height not ideal on mobile
className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 flex flex-col gap-4"
// flex flex-col gap-4 — correct, content stacks vertically
```

Quote text line-clamp:
```typescript
className="font-body text-sm text-brand-navy leading-relaxed italic line-clamp-4 flex-1"
// line-clamp-4 on mobile is correct
```

### 15.2 — SpecialistCard (`components/shared/SpecialistCard.tsx`)

Photo ratio on mobile:
```typescript
className="w-full aspect-[3/4] rounded-xl overflow-hidden bg-gray-100 mb-4"
// 3/4 portrait ratio — at 375px single col, card is ~343px wide → photo is ~343×457px
// This is a tall photo on mobile. Fine for portrait specialist photos.
```

### 15.3 — CollageImageBlock (`components/shared/CollageImageBlock.tsx`)

On mobile the block needs a defined height to prevent collapse:
```typescript
className="relative w-full h-[480px] md:h-[540px]"
// h-[480px] on mobile — fixed height needed for absolute positioning
```

Verify the overlapping images use percentage widths that work on any screen:
```typescript
// Back image
className="absolute top-0 left-0 w-[72%] h-[82%] rounded-xl overflow-hidden shadow-sm rotate-[-3deg] z-0"
// Front image
className="absolute bottom-0 right-0 w-[68%] h-[76%] rounded-xl overflow-hidden shadow-md z-10"
// Percentage widths work on any screen size — correct
```

---

## SECTION 16 — Final audit sweep

After applying all fixes above, open DevTools and test every page at 375px, 768px, and 1280px.

```bash
# Pages to test at all three sizes
localhost:3000           # Homepage all 9 sections
localhost:3000/shop      # Product grid + filter
localhost:3000/shop/[any-valid-slug]  # Product detail
localhost:3000/cart      # Cart items + summary
localhost:3000/booking   # Booking form (must be logged in)
localhost:3000/gallery   # Masonry grid
localhost:3000/about     # Brand story + services
localhost:3000/services  # Service cards
localhost:3000/reviews   # Testimonials grid
localhost:3000/faq       # Accordion
localhost:3000/location  # Map + cards
localhost:3000/pricing   # Price tables
localhost:3000/login     # Auth card
localhost:3000/register  # Auth card
```

**At each page and breakpoint check:**
- [ ] No horizontal scrollbar (no element wider than viewport)
- [ ] All text readable (no overflow, no clipping)
- [ ] All buttons have adequate tap target size (≥44px height)
- [ ] Images maintain correct ratio (no squished or stretched)
- [ ] Two-column layouts stack correctly on mobile
- [ ] Grids use correct column counts per breakpoint
- [ ] CTAs are visible and accessible
- [ ] No content hidden behind fixed navbar (check `pt-16` on main)

---

## SECTION 17 — TypeScript check and commit

```bash
pnpm tsc --noEmit
```

Fix every error. Then:

```bash
pnpm run build
```

Fix any build errors. Then:

```bash
git add .
git commit -m "fix: full site responsive audit — all pages mobile/tablet/desktop"
git push origin main
```

---

## FINAL RESPONSIVE CHECKLIST

### Navbar (all pages)
- [ ] Logo visible at 375px, not overlapping cart icon
- [ ] Hamburger opens mobile drawer full-width
- [ ] All drawer links tappable with adequate tap targets
- [ ] More dropdown appears correctly at 1280px

### Homepage
- [ ] Hero stacks text above photo on mobile
- [ ] Features strip stacks 1-col on mobile (no dividers)
- [ ] About stacks collage above text on mobile
- [ ] Services 2-col on mobile, 4-col on desktop
- [ ] Pricing 1-col on mobile, 2-col on md+
- [ ] Featured products 2-col on mobile, 3-col on desktop
- [ ] Gallery teaser stacks text above photo on mobile
- [ ] Specialists 1-col mobile, 2-col tablet, 3-col desktop
- [ ] Testimonials 1-col mobile, 2-col tablet, 3-col desktop

### Shop
- [ ] Category filter pills scroll horizontally, don't wrap
- [ ] Product grid 2-col mobile, 3-col tablet, 4-col desktop
- [ ] Product detail stacks image above details on mobile
- [ ] Breadcrumb truncates on mobile without overflow

### Cart
- [ ] Cart items layout works at 375px
- [ ] Order summary NOT sticky on mobile (sticky only lg+)
- [ ] WhatsApp button full width

### Booking
- [ ] Form stacks single column on mobile
- [ ] Mobile sticky CTA bar at bottom of screen
- [ ] Slot picker date tabs scroll horizontally
- [ ] Summary card appears below form on mobile

### New pages
- [ ] Services: 1-col mobile, 2-col desktop
- [ ] FAQ: accordion readable, WhatsApp CTA full-width mobile
- [ ] Location: map stacks above cards on mobile
- [ ] Pricing: price names truncate, prices don't overflow
- [ ] Reviews: 1-col mobile, 3-col desktop

### Auth pages
- [ ] Login/register cards have safe 16px edge margin on mobile
- [ ] Form inputs full-width

### Footer
- [ ] 2-col on mobile, 4-col on desktop
- [ ] Copyright bar stacks on mobile