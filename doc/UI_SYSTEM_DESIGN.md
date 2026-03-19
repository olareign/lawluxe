# UI Specification & Design System — Lawluxe Nails

**Version:** 2.0  
**Date:** March 2026  
**For:** IDE AI Agent / Developer Reference  
**Stack:** Next.js 14 · Tailwind CSS · TypeScript  

> This document is the single source of truth for every visual and interaction decision in the Lawluxe Nails web application. The AI agent building this project must follow this spec exactly and never make independent aesthetic decisions that contradict it.

### Changelog — v2.0 (Inspo Update)

Four targeted changes were applied after reviewing the design inspiration reference:

| # | Section | Change |
|---|---|---|
| 1 | §9.8 Product Card | Image aspect ratio changed from `4/5` portrait to `aspect-square` (`1/1`). Cards are now compact and square, matching the inspo's product grid style. |
| 2 | §9.17 *(new)* | **Collage Image Block** component added — two overlapping/offset images used in the About and brand story sections. |
| 3 | §9.18 *(new)* | **Pricing Table Row** component added — inline image + service name + price list row as seen in the inspo's Price Guide section. |
| 4 | §9.19 *(new)* | **Specialist Card** component added — headshot + name + role card for the Team section. |
| 5 | §9.20 *(new)* | **Testimonial Card** component added — star rating + quote + customer info. |
| 6 | §10.1 Homepage | Hero layout changed from full-bleed background image to **split two-column** (text left, contained image right, cream background). Five new sections added: Price Guide, About Collage, Specialists, Testimonials, and a Features strip. |

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Spacing & Layout](#4-spacing--layout)
5. [Elevation & Shadows](#5-elevation--shadows)
6. [Border & Radius](#6-border--radius)
7. [Iconography](#7-iconography)
8. [Motion & Animation](#8-motion--animation)
9. [Component Specs](#9-component-specs)
   - [Button](#91-button)
   - [Input & Textarea](#92-input--textarea)
   - [Badge](#93-badge)
   - [Card](#94-card)
   - [Modal / Drawer](#95-modal--drawer)
   - [Navbar](#96-navbar)
   - [Footer](#97-footer)
   - [Product Card](#98-product-card) ← **updated v2.0**
   - [Customisation Picker](#99-customisation-picker)
   - [Cart Item](#910-cart-item)
   - [WhatsApp Button](#911-whatsapp-button)
   - [Slot Picker](#912-slot-picker)
   - [Admin Sidebar](#913-admin-sidebar)
   - [Data Table](#914-data-table)
   - [Order Status Badge](#915-order-status-badge)
   - [Image Uploader](#916-image-uploader)
   - [Collage Image Block](#917-collage-image-block) ← **new v2.0**
   - [Pricing Table Row](#918-pricing-table-row) ← **new v2.0**
   - [Specialist Card](#919-specialist-card) ← **new v2.0**
   - [Testimonial Card](#920-testimonial-card) ← **new v2.0**
10. [Page Layouts](#10-page-layouts)
    - [Homepage](#101-homepage) ← **updated v2.0**
    - [Shop](#102-shop)
    - [Product Detail](#103-product-detail)
    - [Cart](#104-cart)
    - [Booking](#105-booking)
    - [Gallery](#106-gallery)
    - [Admin Shell](#107-admin-shell)
11. [Responsive Breakpoints](#11-responsive-breakpoints)
12. [Accessibility Rules](#12-accessibility-rules)
13. [Tailwind Config Reference](#13-tailwind-config-reference)
14. [CSS Custom Properties Reference](#14-css-custom-properties-reference)

---

## 1. Design Philosophy

### Aesthetic Direction: **Refined Luxury Editorial**

Lawluxe Nails is a premium brand. The UI must feel like the digital equivalent of a high-end beauty boutique — not a generic e-commerce site.

**Three words that must describe every screen:** Elevated. Clean. Confident.

### Core Principles

**1. Restraint over decoration**
Empty space is not wasted space. Generous whitespace signals premium quality. Do not fill every pixel.

**2. Gold as punctuation, not wallpaper**
The gold accent (`#C9A96E`) is used sparingly — on CTAs, active states, underlines, and highlights only. Overusing it makes it cheap.

**3. Typography does the heavy lifting**
Playfair Display at large sizes IS the design. Let the type breathe. Headings should feel editorial.

**4. Images are the product**
Nail photography must never be cropped awkwardly, squished, or obscured. Always use `object-cover` with correct aspect ratios.

**5. Every interaction has a response**
Buttons scale on hover. Inputs glow on focus. Cards lift. No interaction should feel dead.

### What to avoid
- Drop shadows that look like Microsoft Word clip art (use subtle, single-direction shadows only)
- Gradients on text (the gold is enough)
- Rounded corners larger than `12px` on cards (feels cheap, not luxury)
- Centered body text blocks longer than 2 sentences
- More than 3 font weights on a single page
- Animations that run longer than 400ms

---

## 2. Color System

### CSS Custom Properties

Define these in `app/globals.css` under `:root`:

```css
:root {
  /* Brand */
  --color-navy:        #1A1A2E;
  --color-navy-light:  #252540;
  --color-navy-muted:  #2E2E4A;
  --color-gold:        #C9A96E;
  --color-gold-light:  #D9BF94;
  --color-gold-dark:   #A8843E;
  --color-cream:       #FAF8F5;
  --color-cream-dark:  #F0EDE8;

  /* Neutrals */
  --color-white:       #FFFFFF;
  --color-gray-100:    #F5F4F1;
  --color-gray-200:    #E8E6E1;
  --color-gray-300:    #CCC9C2;
  --color-gray-400:    #A8A49C;
  --color-gray-500:    #6B6A6A;
  --color-gray-600:    #4A4A4A;
  --color-gray-700:    #333333;
  --color-gray-800:    #1E1E1E;

  /* Semantic */
  --color-text-primary:    var(--color-navy);
  --color-text-secondary:  var(--color-gray-500);
  --color-text-muted:      var(--color-gray-400);
  --color-text-inverse:    var(--color-cream);
  --color-bg-primary:      var(--color-cream);
  --color-bg-secondary:    var(--color-white);
  --color-bg-dark:         var(--color-navy);
  --color-border:          var(--color-gray-200);
  --color-border-strong:   var(--color-gray-300);

  /* Status */
  --color-success:     #2D6A4F;
  --color-success-bg:  #EAF4EE;
  --color-warning:     #B7791F;
  --color-warning-bg:  #FEF3C7;
  --color-error:       #C0392B;
  --color-error-bg:    #FDEDED;

  /* WhatsApp */
  --color-whatsapp:    #25D366;
  --color-whatsapp-dark: #1DA851;
}
```

### Tailwind Color Mapping

```typescript
// tailwind.config.ts — colors section
colors: {
  brand: {
    navy:       '#1A1A2E',
    'navy-light': '#252540',
    'navy-muted': '#2E2E4A',
    gold:       '#C9A96E',
    'gold-light': '#D9BF94',
    'gold-dark':  '#A8843E',
    cream:      '#FAF8F5',
    'cream-dark': '#F0EDE8',
  },
  gray: {
    100: '#F5F4F1',
    200: '#E8E6E1',
    300: '#CCC9C2',
    400: '#A8A49C',
    500: '#6B6A6A',
    600: '#4A4A4A',
    700: '#333333',
    800: '#1E1E1E',
  },
  status: {
    success:    '#2D6A4F',
    'success-bg': '#EAF4EE',
    warning:    '#B7791F',
    'warning-bg': '#FEF3C7',
    error:      '#C0392B',
    'error-bg': '#FDEDED',
  },
  whatsapp: {
    DEFAULT: '#25D366',
    dark:    '#1DA851',
  }
}
```

### Color Usage Rules

| Element | Color |
|---|---|
| Page background | `brand-cream` |
| Card / surface background | `white` |
| Dark section background (hero, footer) | `brand-navy` |
| Primary text | `brand-navy` |
| Secondary / body text | `gray-500` |
| Muted / placeholder text | `gray-400` |
| Text on dark backgrounds | `brand-cream` |
| Gold accent (CTA borders, underlines, active states) | `brand-gold` |
| Primary button background | `brand-navy` |
| Primary button text | `brand-cream` |
| Secondary button border | `brand-gold` |
| Secondary button text | `brand-navy` |
| Links | `brand-navy` underlined with `brand-gold` on hover |
| Dividers / borders | `gray-200` |
| Input focus ring | `brand-gold` |
| WhatsApp button | `whatsapp` |

---

## 3. Typography

### Font Loading (`app/layout.tsx`)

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

// Apply to <html>:
// className={`${playfair.variable} ${dmSans.variable}`}
```

### CSS Font Variables

```css
:root {
  --font-display: 'Playfair Display', Georgia, serif;
  --font-body:    'DM Sans', system-ui, sans-serif;
}
```

### Tailwind Font Config

```typescript
fontFamily: {
  display: ['var(--font-display)', 'Georgia', 'serif'],
  body:    ['var(--font-body)', 'system-ui', 'sans-serif'],
},
```

### Type Scale

| Token | Class | Size | Line Height | Weight | Font | Usage |
|---|---|---|---|---|---|---|
| `display-2xl` | `font-display text-5xl lg:text-7xl font-semibold` | 48px / 72px | 1.1 | 600 | Playfair Display | Hero headline |
| `display-xl` | `font-display text-4xl lg:text-5xl font-semibold` | 36px / 48px | 1.15 | 600 | Playfair Display | Page titles |
| `display-lg` | `font-display text-3xl font-medium` | 30px | 1.2 | 500 | Playfair Display | Section headings |
| `display-md` | `font-display text-2xl font-medium` | 24px | 1.3 | 500 | Playfair Display | Card titles, sub-headings |
| `display-sm` | `font-display text-xl font-medium` | 20px | 1.35 | 500 | Playfair Display | Small headings |
| `body-lg` | `font-body text-lg font-normal` | 18px | 1.7 | 400 | DM Sans | Lead paragraphs |
| `body-md` | `font-body text-base font-normal` | 16px | 1.65 | 400 | DM Sans | Body text |
| `body-sm` | `font-body text-sm font-normal` | 14px | 1.6 | 400 | DM Sans | Secondary text, captions |
| `label` | `font-body text-sm font-medium tracking-wide` | 14px | 1.4 | 500 | DM Sans | Form labels, nav items |
| `caption` | `font-body text-xs font-normal` | 12px | 1.5 | 400 | DM Sans | Image captions, footnotes |
| `overline` | `font-body text-xs font-medium tracking-widest uppercase` | 12px | 1.4 | 500 | DM Sans | Category labels, section markers |

### Typography Rules

- **Never** use Playfair Display below 18px — it is illegible at small sizes
- **Never** use more than one display size in the same visual cluster
- Body text maximum line width: `max-w-prose` (65ch) — never full-width paragraphs
- Headings are `tracking-tight` (`letter-spacing: -0.02em`)
- Overline labels are `tracking-widest` (`letter-spacing: 0.12em`) and always `uppercase`
- Price values use `font-display font-medium` — numbers look beautiful in Playfair

---

## 4. Spacing & Layout

### Spacing Scale

Use Tailwind's default spacing scale. Key values for this project:

| Token | Value | Usage |
|---|---|---|
| `space-1` | 4px | Tight gaps between inline elements |
| `space-2` | 8px | Icon-to-label gaps, small padding |
| `space-3` | 12px | Input internal padding (vertical) |
| `space-4` | 16px | Default internal component padding |
| `space-5` | 20px | Card padding (mobile) |
| `space-6` | 24px | Card padding (desktop), section inner padding |
| `space-8` | 32px | Between related content blocks |
| `space-10` | 40px | Between cards in a grid |
| `space-12` | 48px | Section top/bottom padding (mobile) |
| `space-16` | 64px | Section top/bottom padding (desktop) |
| `space-20` | 80px | Large section padding |
| `space-24` | 96px | Hero section padding |

### Page Container

```tsx
// Use this wrapper for all page content
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  {/* content */}
</div>
```

Max content width: `1280px` (`max-w-7xl`)  
Horizontal page padding: `16px` (mobile) → `24px` (sm) → `32px` (lg)

### Section Spacing

```tsx
// Standard section wrapper
<section className="py-12 lg:py-20">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    {/* content */}
  </div>
</section>
```

### Grid System

| Context | Columns | Gap |
|---|---|---|
| Product grid (mobile) | 2 columns | 16px |
| Product grid (tablet) | 3 columns | 20px |
| Product grid (desktop) | 4 columns | 24px |
| Gallery grid (mobile) | 2 columns | 8px |
| Gallery grid (desktop) | 3 columns | 12px |
| Admin tables | full width | — |
| Two-column layout | `grid-cols-1 lg:grid-cols-2` | 48px |
| Three-column layout | `grid-cols-1 md:grid-cols-3` | 32px |

---

## 5. Elevation & Shadows

Only two shadow levels are used. No dramatic drop shadows.

```css
:root {
  --shadow-sm: 0 1px 3px rgba(26, 26, 46, 0.06), 0 1px 2px rgba(26, 26, 46, 0.04);
  --shadow-md: 0 4px 16px rgba(26, 26, 46, 0.08), 0 2px 6px rgba(26, 26, 46, 0.05);
  --shadow-hover: 0 8px 24px rgba(26, 26, 46, 0.12), 0 4px 8px rgba(26, 26, 46, 0.06);
}
```

```typescript
// tailwind.config.ts
boxShadow: {
  sm:    '0 1px 3px rgba(26, 26, 46, 0.06), 0 1px 2px rgba(26, 26, 46, 0.04)',
  md:    '0 4px 16px rgba(26, 26, 46, 0.08), 0 2px 6px rgba(26, 26, 46, 0.05)',
  hover: '0 8px 24px rgba(26, 26, 46, 0.12), 0 4px 8px rgba(26, 26, 46, 0.06)',
  'gold-glow': '0 0 0 3px rgba(201, 169, 110, 0.25)',
}
```

| Element | Shadow |
|---|---|
| Cards (default) | `shadow-sm` |
| Cards (hover) | `shadow-hover` |
| Modals / drawers | `shadow-md` |
| Input focus | `shadow-gold-glow` (focus ring) |
| Buttons | none (use border + background instead) |

---

## 6. Border & Radius

```typescript
// tailwind.config.ts
borderRadius: {
  none:  '0',
  sm:    '4px',
  md:    '8px',
  lg:    '12px',
  xl:    '16px',
  full:  '9999px',
}
```

| Element | Radius |
|---|---|
| Cards | `rounded-lg` (12px) |
| Buttons (default) | `rounded-md` (8px) |
| Buttons (pill style) | `rounded-full` |
| Inputs | `rounded-md` (8px) |
| Badges | `rounded-full` |
| Images in cards | `rounded-lg` on container, `rounded-t-lg` on image |
| Modal | `rounded-xl` (16px) |
| Colour swatches | `rounded-full` |
| Admin table rows | no radius (table is full-width) |

Border width: always `1px`. Never `2px` borders except on active/focus states.

---

## 7. Iconography

Use **Lucide React** exclusively. Install: `npm install lucide-react`

```tsx
import { ShoppingCart, ChevronRight, X, Check, Star } from 'lucide-react'
```

### Icon Size Rules

| Context | Size class | Pixel size |
|---|---|---|
| Inline with body text | `w-4 h-4` | 16px |
| Button icons | `w-4 h-4` | 16px |
| Navigation icons | `w-5 h-5` | 20px |
| Feature / section icons | `w-6 h-6` | 24px |
| Hero / large decorative | `w-8 h-8` | 32px |

### Icon Color Rules
- Icons inherit text color by default (`currentColor`) — do not hardcode icon colors
- Icons on dark backgrounds use `text-brand-cream`
- Decorative icons use `text-brand-gold`

### Icons Used Per Feature

| Feature | Icon |
|---|---|
| Cart | `ShoppingCart` |
| Close / dismiss | `X` |
| Confirm / success | `Check`, `CheckCircle` |
| Navigate next | `ChevronRight` |
| Navigate back | `ChevronLeft` |
| Upload image | `Upload`, `ImagePlus` |
| Delete | `Trash2` |
| Edit | `Pencil` |
| Calendar / booking | `CalendarDays` |
| Time / slot | `Clock` |
| Search | `Search` |
| Filter | `SlidersHorizontal` |
| WhatsApp | Use SVG logo (see WhatsApp Button spec) |
| Menu (mobile) | `Menu` |
| Admin dashboard | `LayoutDashboard` |
| Products | `Package` |
| Orders | `ClipboardList` |
| Schedule | `CalendarRange` |
| Pricing | `Tags` |
| Logout | `LogOut` |
| Star / featured | `Star`, `Sparkles` |
| Location / Nigeria | `MapPin` |
| Instagram | `Instagram` |

---

## 8. Motion & Animation

### Duration & Easing

```css
:root {
  --duration-fast:   150ms;
  --duration-normal: 250ms;
  --duration-slow:   400ms;
  --ease-out:        cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out:     cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring:     cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

```typescript
// tailwind.config.ts
transitionTimingFunction: {
  'out-expo':  'cubic-bezier(0.16, 1, 0.3, 1)',
  'spring':    'cubic-bezier(0.34, 1.56, 0.64, 1)',
},
transitionDuration: {
  '150': '150ms',
  '250': '250ms',
  '400': '400ms',
},
```

### Standard Transitions

Apply these utility classes consistently:

```tsx
// Hover state on cards
className="transition-all duration-250 ease-out-expo hover:shadow-hover hover:-translate-y-1"

// Hover state on buttons
className="transition-all duration-150 ease-out-expo"

// Hover state on links
className="transition-colors duration-150"

// Modal / drawer entrance
className="transition-all duration-400 ease-out-expo"

// Input focus transition
className="transition-shadow duration-150"
```

### Page Load Animation

On the homepage only, use staggered fade-in for content sections:

```css
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

.animate-fade-in-up {
  animation: fadeInUp var(--duration-slow) var(--ease-out) both;
}
```

Apply with staggered delays: `style={{ animationDelay: '0ms' }}`, `200ms`, `400ms`, etc.

### Rules
- **Never** animate properties that cause layout (width, height, top, left) — only `transform` and `opacity`
- **Never** run animations longer than `400ms` except for page transitions
- All animations must be wrapped in `@media (prefers-reduced-motion: no-preference)` when using `@keyframes`
- Hover transitions are always `duration-150` or `duration-250` — never slower

---

## 9. Component Specs

### 9.1 Button

Three variants. Use exact class strings below — do not improvise.

#### Primary Button
Dark navy background, cream text. The main CTA.

```tsx
// Tailwind classes
const primary = `
  inline-flex items-center justify-center gap-2
  px-6 py-3 rounded-md
  bg-brand-navy text-brand-cream
  font-body text-sm font-medium tracking-wide
  border border-brand-navy
  transition-all duration-150 ease-out-expo
  hover:bg-brand-navy-light hover:border-brand-navy-light
  active:scale-[0.98]
  disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2
`
```

#### Secondary Button
Transparent with gold border. Supporting CTA.

```tsx
const secondary = `
  inline-flex items-center justify-center gap-2
  px-6 py-3 rounded-md
  bg-transparent text-brand-navy
  font-body text-sm font-medium tracking-wide
  border border-brand-gold
  transition-all duration-150 ease-out-expo
  hover:bg-brand-gold hover:text-brand-navy
  active:scale-[0.98]
  disabled:opacity-40 disabled:cursor-not-allowed
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2
`
```

#### Ghost Button
No background, no border. For tertiary actions.

```tsx
const ghost = `
  inline-flex items-center justify-center gap-2
  px-4 py-2 rounded-md
  bg-transparent text-gray-500
  font-body text-sm font-medium
  transition-colors duration-150
  hover:text-brand-navy hover:bg-gray-100
  active:scale-[0.98]
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold
`
```

#### Sizes

| Size | Padding | Font size | Usage |
|---|---|---|---|
| `sm` | `px-4 py-2` | `text-xs` | Admin panels, inline actions |
| `md` (default) | `px-6 py-3` | `text-sm` | Standard CTAs |
| `lg` | `px-8 py-4` | `text-base` | Hero CTAs |

#### Loading State
When `isLoading` is true: show a `Spinner` icon (`w-4 h-4 animate-spin`) in place of icon, disable the button, keep text visible.

---

### 9.2 Input & Textarea

```tsx
// Base input classes
const inputBase = `
  w-full px-4 py-3 rounded-md
  bg-white border border-gray-200
  font-body text-sm text-brand-navy
  placeholder:text-gray-400
  transition-shadow duration-150
  focus:outline-none focus:border-brand-gold focus:shadow-gold-glow
  disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
`

// Error state — append these:
const inputError = `border-status-error focus:border-status-error focus:shadow-[0_0_0_3px_rgba(192,57,43,0.2)]`
```

#### Label
```tsx
<label className="block font-body text-sm font-medium text-brand-navy mb-1.5">
  Phone number
</label>
```

#### Helper / Error text
```tsx
// Helper
<p className="mt-1.5 font-body text-xs text-gray-400">Include country code, e.g. +234...</p>

// Error
<p className="mt-1.5 font-body text-xs text-status-error">This field is required</p>
```

#### Select
Same classes as input. Use native `<select>` styled with Tailwind — no custom dropdown library.

```tsx
const selectBase = `
  w-full px-4 py-3 rounded-md
  bg-white border border-gray-200
  font-body text-sm text-brand-navy
  appearance-none cursor-pointer
  bg-[url("data:image/svg+xml,...chevron...")] bg-no-repeat bg-[right_12px_center]
  focus:outline-none focus:border-brand-gold focus:shadow-gold-glow
`
```

---

### 9.3 Badge

Small pill labels. Always `rounded-full`.

```tsx
// Category badge on product cards
const categoryBadge = `
  inline-flex items-center px-3 py-1 rounded-full
  font-body text-xs font-medium tracking-wide uppercase
`

// Variants:
// Press-on
'bg-brand-cream text-brand-navy border border-gray-200'

// Service
'bg-brand-navy text-brand-cream'

// Custom
'bg-brand-gold/10 text-brand-gold-dark border border-brand-gold/30'

// Kit
'bg-gray-100 text-gray-600'
```

---

### 9.4 Card

Base card used for products and content blocks.

```tsx
const cardBase = `
  bg-white rounded-lg border border-gray-200
  shadow-sm overflow-hidden
  transition-all duration-250 ease-out-expo
  hover:shadow-hover hover:-translate-y-1
`
```

Card internal padding: `p-5` (mobile), `p-6` (desktop)

Never mix padding directly on the card root when it contains a full-bleed image at the top. Use padding only on the content section below the image.

---

### 9.5 Modal / Drawer

#### Modal (desktop)
```tsx
// Overlay
'fixed inset-0 bg-brand-navy/50 backdrop-blur-sm z-50 flex items-center justify-center p-4'

// Panel
'bg-white rounded-xl shadow-md w-full max-w-lg max-h-[90vh] overflow-y-auto'

// Header
'flex items-center justify-between px-6 py-4 border-b border-gray-200'

// Body
'px-6 py-5'

// Footer
'flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200'
```

#### Drawer (mobile — slides from bottom)
```tsx
// Panel
'fixed bottom-0 inset-x-0 bg-white rounded-t-xl shadow-md z-50 max-h-[90vh] overflow-y-auto'
```

Always include a close button (`X` icon, top-right of header) and allow clicking the overlay to close.

---

### 9.6 Navbar

**Desktop layout:** Logo left · Nav links centre · Cart icon + "Book Now" CTA right  
**Mobile layout:** Logo left · Hamburger right (opens drawer with nav links)

```tsx
// Navbar root
'fixed top-0 left-0 right-0 z-40 bg-brand-cream/95 backdrop-blur-md border-b border-gray-200'

// Inner container
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between'

// Logo — Playfair Display, brand-navy
'font-display text-xl font-semibold text-brand-navy tracking-tight'

// Nav links
'font-body text-sm font-medium text-gray-500 hover:text-brand-navy transition-colors duration-150'

// Active nav link
'text-brand-navy relative after:absolute after:bottom-[-2px] after:left-0 after:right-0 after:h-[2px] after:bg-brand-gold after:rounded-full'

// Cart icon button
'relative p-2 text-brand-navy hover:text-brand-gold transition-colors duration-150'
// Cart count badge: 'absolute -top-1 -right-1 w-4 h-4 bg-brand-gold text-brand-navy rounded-full font-body text-[10px] font-medium flex items-center justify-center'
```

Navbar becomes slightly more opaque on scroll (add class `bg-brand-cream shadow-sm` via scroll listener).

---

### 9.7 Footer

Two sections: main content row + copyright bar.

```tsx
// Root
'bg-brand-navy text-brand-cream'

// Main row
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-12'

// Brand column: logo + tagline + socials
// Links column: Shop, Book, Gallery, About
// Contact column: WhatsApp link, email, location (Lagos/Nigeria)

// Link style in footer
'font-body text-sm text-brand-cream/60 hover:text-brand-gold transition-colors duration-150'

// Copyright bar
'border-t border-white/10 py-6'
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2'
'font-body text-xs text-brand-cream/40'
```

---

### 9.8 Product Card

> **v2.0 change:** Image aspect ratio updated from `4/5` portrait to `aspect-square` (`1/1`), matching the inspo reference. Product cards are now compact and square — this applies everywhere: shop grid, featured products on homepage, and related products on the product detail page.

Used in the shop grid. Aspect ratio of image: `1/1` (square).

```
┌─────────────────────┐
│                     │  ← Image (aspect-ratio: 1/1, object-cover)
│   [Category badge]  │  ← Positioned top-left, inside image
│                     │
└─────────────────────┘
│ Product Name        │  ← font-display text-base font-medium
│ From ₦12,500        │  ← font-display text-sm text-brand-gold
│ [Customisable ✦]    │  ← Only if has options. font-body text-xs text-gray-400
└─────────────────────┘
```

```tsx
// Card wrapper — add 'group' for hover image zoom
const productCard = `
  bg-white rounded-lg border border-gray-200
  shadow-sm overflow-hidden
  transition-all duration-250 ease-out-expo
  hover:shadow-hover hover:-translate-y-1
  group cursor-pointer
`

// Image container — SQUARE, not portrait
'relative aspect-square overflow-hidden rounded-t-lg bg-gray-100'

// Image — zoom on card hover
'w-full h-full object-cover transition-transform duration-400 ease-out group-hover:scale-105'

// Category badge (absolute positioned over image, top-left)
'absolute top-3 left-3'

// Content section
'p-4'

// Product name — slightly smaller than v1.0 to match compact card
'font-display text-base font-medium text-brand-navy leading-tight line-clamp-2'

// Price
'font-display text-sm text-brand-gold mt-1'

// Customisable flag
'font-body text-xs text-gray-400 mt-1.5 flex items-center gap-1'
```

#### Product Card in Featured Section (Homepage)

The homepage featured product section uses the same `aspect-square` card but with a slightly larger content area since only 4 cards appear:

```tsx
// Content section — more padding on featured cards
'p-5'

// Product name — one size up on featured
'font-display text-lg font-medium text-brand-navy leading-tight line-clamp-2'

// Price
'font-display text-base text-brand-gold mt-1'
```

#### Skeleton Loading State

While products are fetching, render skeleton cards:

```tsx
// Skeleton card
<div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
  <div className="aspect-square skeleton" />
  <div className="p-4 space-y-2">
    <div className="h-4 skeleton rounded w-3/4" />
    <div className="h-3 skeleton rounded w-1/3" />
  </div>
</div>
```

---

### 9.9 Customisation Picker

Displayed on the product detail page. One group per option type.

```tsx
// Group wrapper
'space-y-5'

// Group label (e.g. "Shape")
'font-body text-sm font-medium text-brand-navy mb-2 tracking-wide'

// Option pills row
'flex flex-wrap gap-2'

// Option pill (unselected)
`px-4 py-2 rounded-full border border-gray-200
 font-body text-sm text-gray-500
 cursor-pointer transition-all duration-150
 hover:border-brand-gold hover:text-brand-navy`

// Option pill (selected)
`px-4 py-2 rounded-full border border-brand-gold
 bg-brand-gold/10 text-brand-navy font-medium
 cursor-pointer transition-all duration-150`

// Colour swatch (for colour options)
// Use a circle instead of a pill
`w-8 h-8 rounded-full border-2 cursor-pointer transition-all duration-150
 border-transparent hover:border-brand-gold`
// When selected, add: 'border-brand-gold scale-110 shadow-gold-glow'
```

Price update display (below picker):
```tsx
// Total price area
'mt-6 flex items-center justify-between py-4 border-t border-gray-200'

// Price value
'font-display text-2xl font-medium text-brand-navy'

// Price note
'font-body text-xs text-gray-400'
```

---

### 9.10 Cart Item

```
┌──────────────────────────────────────────────────┐
│ [60x75 img]  Product Name              ₦12,500   │
│              Size: M · Shape: Almond             │
│              [−] [1] [+]          [Remove 🗑]    │
└──────────────────────────────────────────────────┘
```

```tsx
// Row wrapper
'flex gap-4 py-5 border-b border-gray-200 last:border-b-0'

// Image
'w-16 h-20 rounded-md object-cover bg-gray-100 flex-shrink-0'

// Content
'flex-1 min-w-0'

// Product name
'font-display text-base font-medium text-brand-navy'

// Options summary
'font-body text-xs text-gray-400 mt-0.5'

// Quantity controls
'flex items-center gap-2 mt-3'
// Button: 'w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center font-body text-sm text-gray-500 hover:border-brand-gold hover:text-brand-navy transition-colors duration-150'
// Count: 'font-body text-sm font-medium text-brand-navy w-6 text-center'

// Price (right-aligned)
'font-display text-base font-medium text-brand-navy flex-shrink-0'
```

---

### 9.11 WhatsApp Button

The most important CTA on the cart page. Full-width, prominent.

```tsx
const whatsappBtn = `
  w-full flex items-center justify-center gap-3
  px-8 py-4 rounded-md
  bg-[#25D366] text-white
  font-body text-base font-medium
  transition-all duration-150 ease-out-expo
  hover:bg-[#1DA851]
  active:scale-[0.99]
  disabled:opacity-50 disabled:cursor-not-allowed
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2
`
```

WhatsApp SVG logo (use inline, not Lucide):
```tsx
<svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
</svg>
```

Label text: `Send Order via WhatsApp`

Below the button, add a reassurance line:
```tsx
<p className="text-center font-body text-xs text-gray-400 mt-2">
  Your order will be sent to Lawluxe Nails on WhatsApp
</p>
```

---

### 9.12 Slot Picker

```tsx
// Date tabs (horizontal scroll on mobile)
'flex gap-2 overflow-x-auto pb-2 scrollbar-none'

// Date tab (unselected)
`flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-lg border border-gray-200
 cursor-pointer transition-all duration-150 hover:border-brand-gold`

// Date tab (selected)
`flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-lg border border-brand-gold
 bg-brand-navy text-brand-cream`

// Day name (inside tab)
'font-body text-xs uppercase tracking-widest text-current'
// Date number
'font-display text-xl font-medium text-current'

// Time slots grid (below date tabs)
'grid grid-cols-3 sm:grid-cols-4 gap-2 mt-4'

// Time slot (available)
`px-3 py-2.5 rounded-md border border-gray-200 text-center
 font-body text-sm text-gray-500
 cursor-pointer transition-all duration-150 hover:border-brand-gold hover:text-brand-navy`

// Time slot (selected)
'px-3 py-2.5 rounded-md border border-brand-gold bg-brand-gold/10 text-brand-navy font-medium'

// Time slot (unavailable / booked)
'px-3 py-2.5 rounded-md border border-gray-100 text-center font-body text-sm text-gray-300 cursor-not-allowed line-through bg-gray-50'
```

---

### 9.13 Admin Sidebar

Fixed left sidebar on desktop, collapsible drawer on mobile.

```tsx
// Sidebar root
'fixed left-0 top-0 h-full w-64 bg-brand-navy flex flex-col z-30'

// Logo area
'px-6 py-5 border-b border-white/10'
// Logo text: 'font-display text-lg font-semibold text-brand-cream'
// Sub-label: 'font-body text-xs text-brand-cream/40 tracking-widest uppercase mt-0.5'

// Nav section label
'px-6 pt-6 pb-2 font-body text-[10px] text-brand-cream/30 tracking-widest uppercase'

// Nav item (inactive)
`mx-3 px-3 py-2.5 rounded-md flex items-center gap-3
 font-body text-sm font-medium text-brand-cream/60
 cursor-pointer transition-colors duration-150
 hover:text-brand-cream hover:bg-white/5`

// Nav item (active)
`mx-3 px-3 py-2.5 rounded-md flex items-center gap-3
 font-body text-sm font-medium text-brand-navy
 bg-brand-gold cursor-pointer`

// Bottom section (logout)
'mt-auto px-6 py-5 border-t border-white/10'
```

---

### 9.14 Data Table

Used in admin panels for products and orders.

```tsx
// Table wrapper
'w-full overflow-x-auto rounded-lg border border-gray-200'

// Table
'w-full text-left border-collapse'

// Header row
'bg-gray-100 border-b border-gray-200'

// Header cell
'px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap'

// Body row
'border-b border-gray-200 last:border-b-0 transition-colors duration-150 hover:bg-gray-50'

// Body row (clickable / expandable)
'... cursor-pointer hover:bg-brand-cream'

// Body cell
'px-4 py-3 font-body text-sm text-brand-navy'

// Cell with muted text (e.g. date, ID)
'px-4 py-3 font-body text-sm text-gray-400'

// Action cell (always right-aligned)
'px-4 py-3 text-right whitespace-nowrap'
```

---

### 9.15 Order Status Badge

```tsx
// Base
'inline-flex items-center px-2.5 py-1 rounded-full font-body text-xs font-medium'

// Pending
'bg-status-warning-bg text-status-warning'

// Confirmed
'bg-blue-50 text-blue-700'

// Completed
'bg-status-success-bg text-status-success'
```

---

### 9.16 Image Uploader

Drag-and-drop area for the admin products panel.

```tsx
// Drop zone (idle)
`border-2 border-dashed border-gray-300 rounded-lg p-8
 flex flex-col items-center justify-center gap-3 text-center
 cursor-pointer transition-colors duration-150
 hover:border-brand-gold hover:bg-brand-gold/5`

// Drop zone (dragging over)
'border-brand-gold bg-brand-gold/10'

// Icon
'w-8 h-8 text-gray-400'

// Label
'font-body text-sm font-medium text-gray-500'

// Sub-label
'font-body text-xs text-gray-400'

// Uploaded image preview
'relative w-24 h-24 rounded-md overflow-hidden border border-gray-200'
// Remove button on preview: 'absolute top-1 right-1 w-5 h-5 bg-status-error rounded-full flex items-center justify-center'
```

---

### 9.17 Collage Image Block

> **New in v2.0.** Used in the About / brand story section on the homepage and the `/about` page. Two images are stacked with an offset — the back image is rotated slightly and the front image overlaps it. This gives the editorial, collaged feel seen in the inspo reference.

```
         ┌──────────────────┐
         │                  │  ← Back image (rotated -3deg, slightly behind)
      ┌──┤──────────────┐   │
      │  │              ├───┘
      │  │  Front image │      ← Front image (no rotation, raised with shadow)
      │  │              │
      └──┴──────────────┘
```

```tsx
// Outer wrapper — needs relative positioning and enough height for the offset
'relative w-full h-[480px] md:h-[560px]'

// Back image container — offset up-left, slight CCW rotation
`absolute top-0 left-0
 w-[75%] h-[85%]
 rounded-lg overflow-hidden
 shadow-sm
 rotate-[-3deg]
 z-0`

// Back image
'w-full h-full object-cover'

// Front image container — offset down-right, sits on top, no rotation
`absolute bottom-0 right-0
 w-[70%] h-[80%]
 rounded-lg overflow-hidden
 shadow-md
 z-10`

// Front image
'w-full h-full object-cover'

// Optional gold accent square (decorative, bottom-left corner)
`absolute bottom-[-12px] left-[-12px]
 w-20 h-20 rounded-sm
 bg-brand-gold/20
 z-[-1]`
```

**Rules:**
- Always use two real nail photography images — never placeholders in production
- The back image should show detail work (e.g. close-up of a single nail)
- The front image should show the fuller result (e.g. hands with finished nails)
- On mobile (`< md`): collapse to a single stacked image, no rotation — `rotate-0`, front image full width
- Never add text inside the collage container

---

### 9.18 Pricing Table Row

> **New in v2.0.** Used in the Price Guide section on the homepage. Each row shows a small thumbnail image on the left, the service name in the centre, and the price right-aligned. Rows are grouped under a service category heading.

```
┌────────────────────────────────────────────────┐
│  PRICE GUIDE                                   │  ← Section heading (display-lg, centred)
│  Simple pricing for nails you'll love          │  ← Sub-copy (body-sm, centred, gray-400)
├──────────────────────┬─────────────────────────┤
│  [img] Manicure      │  [img] Pedicure          │  ← Two columns, each with its own list
│  ─────────────────   │  ─────────────────────   │
│  Classic    ₦8,000   │  Classic       ₦10,000   │
│  Organic    ₦10,000  │  Organic       ₦12,000   │
│  Gel Polish ₦12,000  │  Gel Polish    ₦14,000   │
│  Lux Spa   ₦15,000   │  Lux Spa       ₦18,000   │
└──────────────────────┴─────────────────────────┘
```

```tsx
// Section wrapper
'py-16 lg:py-20 bg-white'

// Section inner
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'

// Section heading — centred
'font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2'

// Section title — centred
'font-display text-3xl font-medium text-brand-navy text-center mb-2'

// Section sub-copy — centred
'font-body text-sm text-gray-400 text-center mb-12'

// Grid — two columns on md+, single column on mobile
'grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12'

// Category column
'space-y-0'

// Category header (image + category name)
'flex items-center gap-4 mb-4 pb-4 border-b border-gray-200'

// Category thumbnail image
'w-16 h-16 rounded-md object-cover flex-shrink-0'

// Category name
'font-display text-xl font-medium text-brand-navy'

// Price row
'flex items-center justify-between py-2.5 border-b border-gray-100 last:border-b-0'

// Price row — service name
'font-body text-sm text-gray-600'

// Price row — price value (right)
'font-display text-sm font-medium text-brand-navy'
```

**Rules:**
- Category thumbnails come from the `gallery_images` table or static assets — use real nail photos
- Prices are fetched from `customisation_options` table via the admin pricing panel
- On mobile: the two columns stack vertically (Manicure above Pedicure)
- This section lives between the Hero and Featured Products sections on the homepage

---

### 9.19 Specialist Card

> **New in v2.0.** Used in the "Our Nail Specialists" section on the homepage. Displays a headshot, name, and role. The inspo shows 3 cards in a row with a plain, clean layout.

```
┌──────────────────┐
│                  │  ← Headshot (aspect-[3/4], object-cover, object-top)
│   [Photo]        │
│                  │
└──────────────────┘
  Specialist Name   ← font-display text-base font-medium, centred
  Role / Title      ← font-body text-sm text-gray-400, centred
```

```tsx
// Card wrapper
'flex flex-col items-center text-center'

// Image container
'w-full aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 mb-4'

// Headshot image
'w-full h-full object-cover object-top'

// Name
'font-display text-base font-medium text-brand-navy'

// Role
'font-body text-sm text-gray-400 mt-0.5'
```

**Section wrapper:**
```tsx
// Section
'py-16 lg:py-20 bg-brand-cream'

// Overline
'font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2'

// Title
'font-display text-3xl font-medium text-brand-navy text-center mb-3'

// Sub-copy
'font-body text-sm text-gray-400 text-center max-w-xl mx-auto mb-12'

// Grid — 3 columns on md+
'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8'
```

**Rules:**
- Specialist data (name, role, photo URL) is managed in Supabase in a `specialists` table
- Add a `specialists` table to the DB schema: `id, name, role, photo_url, display_order`
- Image `object-top` ensures faces are never cropped — always use this for headshots
- On mobile: single column, each card takes full width

---

### 9.20 Testimonial Card

> **New in v2.0.** Used in the "What Our Clients Say?" section on the homepage. Displays a star rating, a quote, and the customer's name + optional avatar stack.

```
┌────────────────────────────────────────────────┐
│  ★★★★★                                         │  ← 5 gold stars (always 5)
│                                                │
│  "My Lawluxe pedicure was such a relaxing      │  ← Quote (body-md, italic, navy)
│   experience from start to finish..."          │
│                                                │
│  [avatar] Amara J. · Lagos                    │  ← Customer name + location
└────────────────────────────────────────────────┘
```

```tsx
// Card wrapper
`bg-white rounded-lg border border-gray-200
 shadow-sm p-6 flex flex-col gap-4`

// Stars row
'flex items-center gap-0.5'

// Star icon (use inline SVG filled gold, not Lucide Star which is outline)
// Each star: w-4 h-4, fill: #C9A96E
// Render 5 stars always
<svg viewBox="0 0 20 20" className="w-4 h-4" fill="#C9A96E">
  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
</svg>

// Quote text
'font-body text-sm text-brand-navy leading-relaxed italic flex-1'

// Customer row
'flex items-center gap-3 pt-2 border-t border-gray-100'

// Avatar (small circle, initials fallback if no photo)
'w-8 h-8 rounded-full bg-brand-gold/20 flex items-center justify-center flex-shrink-0 overflow-hidden'
// If photo: <Image className="w-full h-full object-cover" />
// If initials: <span className="font-body text-xs font-medium text-brand-gold-dark">AJ</span>

// Customer name
'font-body text-sm font-medium text-brand-navy'

// Location (optional)
'font-body text-xs text-gray-400'
```

**Section wrapper:**
```tsx
// Section
'py-16 lg:py-20 bg-white'

// Overline
'font-body text-xs font-medium tracking-widest uppercase text-brand-gold text-center mb-2'

// Title
'font-display text-3xl font-medium text-brand-navy text-center mb-12'

// Grid — 1 column mobile, 2 tablet, 3 desktop
'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
```

**Rules:**
- Quote text must be truncated at ~200 characters with `line-clamp-4` to keep cards uniform height
- Always show exactly 5 stars — no partial ratings displayed (keep it simple and positive)
- Testimonials are stored in Supabase in a `testimonials` table: `id, customer_name, location, quote, avatar_url, display_order`
- The agent must add `testimonials` to the DB schema in `IMPLEMENTATION_PLAN.md`

---

## 10. Page Layouts

### 10.1 Homepage

> **v2.0 change:** Hero is now a split two-column layout on a cream background — NOT a full-bleed dark image. Five new sections added after the hero, matching the inspo layout sequence.

```
┌──────────────────────────────────────────────────────┐
│ NAVBAR (fixed, h-16)                                 │
├──────────────────────────────────────────────────────┤
│                                                      │
│  HERO  (pt-32 pb-20, bg: brand-cream)               │
│  ┌─────────────────────┬──────────────────────────┐  │
│  │                     │                          │  │
│  │  TEXT COLUMN        │  IMAGE COLUMN            │  │
│  │  (left, 50%)        │  (right, 50%)            │  │
│  │                     │                          │  │
│  │  Overline label     │  Single nail photo       │  │
│  │  Headline           │  aspect-[4/5]            │  │
│  │  (display-2xl)      │  rounded-lg              │  │
│  │  Sub-copy           │  object-cover            │  │
│  │  (body-lg)          │  shadow-md               │  │
│  │                     │                          │  │
│  │  [Book Appt]        │  ┌──────────────────┐   │  │
│  │  [Shop Now]         │  │ Featured product  │   │  │
│  │                     │  │ mini card (below  │   │  │
│  │  ★★★★★ 5.0          │  │ main image)      │   │  │
│  │  "See More" link    │  └──────────────────┘   │  │
│  └─────────────────────┴──────────────────────────┘  │
│                                                      │
├──────────────────────────────────────────────────────┤
│  FEATURES STRIP  (py-14, bg: brand-navy)             │
│  3 columns: icon + label + short desc               │
│  • Convenient Location                              │
│  • Expert Nail Artists                              │
│  • Creative Nail Designs                            │
├──────────────────────────────────────────────────────┤
│  ABOUT / BRAND STORY  (py-20, bg: brand-cream)       │
│  ┌──────────────────────┬───────────────────────┐    │
│  │  COLLAGE IMAGE BLOCK │  TEXT COLUMN          │    │
│  │  (§9.17)             │  Overline label       │    │
│  │  left 50%            │  Heading (display-xl) │    │
│  │                      │  Body copy (2 paras)  │    │
│  │                      │  [More About Us →]    │    │
│  └──────────────────────┴───────────────────────┘    │
├──────────────────────────────────────────────────────┤
│  SERVICES  (py-16, bg: white)                        │
│  Centred overline + heading                         │
│  "Beautiful Nails, Crafted With Care And Style"     │
│  4-col service cards: icon + name + desc            │
│  (Manicure, Pedicure, Wig Revamp, Wigging)          │
├──────────────────────────────────────────────────────┤
│  PRICE GUIDE  (py-20, bg: white)                     │
│  Centred heading + sub-copy                         │
│  2-col pricing table (§9.18)                        │
│  Left col: Manicure list · Right col: Pedicure list │
├──────────────────────────────────────────────────────┤
│  FEATURED PRODUCTS  (py-20, bg: brand-cream)         │
│  Overline + heading (left-aligned on desktop)       │
│  [View All Products →] button top-right             │
│  4-col product grid (square cards §9.8)             │
├──────────────────────────────────────────────────────┤
│  GALLERY TEASER  (py-20, bg: white)                  │
│  Overline "Nail Gallery" + heading                  │
│  2-col layout:                                      │
│    Left: text + description + [View Gallery] btn   │
│    Right: 2×2 image grid (square, gap-3)            │
├──────────────────────────────────────────────────────┤
│  SPECIALISTS  (py-20, bg: brand-cream)               │
│  Centred overline + heading + sub-copy              │
│  3-col specialist card grid (§9.19)                 │
├──────────────────────────────────────────────────────┤
│  TESTIMONIALS  (py-20, bg: white)                    │
│  Centred overline + heading                         │
│  3-col testimonial card grid (§9.20)                │
├──────────────────────────────────────────────────────┤
│  FOOTER                                              │
└──────────────────────────────────────────────────────┘
```

#### Hero — Detailed Spec

The hero is the most important section. Implement it exactly as described.

```tsx
// Hero section — cream bg, top padding accounts for fixed navbar
'pt-32 pb-20 bg-brand-cream'

// Inner grid — two equal columns on lg+, stacked on mobile
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
'grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center'

// ─── LEFT COLUMN ───

// Overline
'font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-4'
// Text: e.g. "Premium Nail Care · Lagos, Nigeria"

// Headline — largest text on the page
'font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-brand-navy leading-[1.1] tracking-tight mb-6'
// Text: "Elevate Your Nails With Pure, Natural Elegance"

// Sub-copy
'font-body text-base lg:text-lg text-gray-500 leading-relaxed mb-8 max-w-md'

// CTA row
'flex items-center gap-4 flex-wrap mb-10'
// Primary: [Book Appointment] — primary button lg size
// Secondary: [Shop Now] — secondary button lg size

// Social proof row (star + rating + link)
'flex items-center gap-3'
// Stars: 5 inline gold star SVGs (w-4 h-4, fill: #C9A96E)
// Rating text: 'font-body text-sm font-medium text-brand-navy' — "5.0"
// Separator: 'text-gray-300' · character
// Link: 'font-body text-sm text-gray-400 hover:text-brand-gold link-gold cursor-pointer'
// Link text: "See Reviews"

// ─── RIGHT COLUMN ───

// Image column wrapper
'relative'

// Main hero image
'relative aspect-[4/5] rounded-lg overflow-hidden shadow-md'
// Use next/image with fill + object-cover
// alt: "Lawluxe Nails — beautifully finished nails close up"

// Featured product mini-card (below main image)
`mt-4 bg-white rounded-lg border border-gray-200 shadow-sm
 flex items-center gap-3 p-3 max-w-[220px]`

// Mini card image
'w-12 h-14 rounded-md object-cover flex-shrink-0 bg-gray-100'

// Mini card content
'flex-1 min-w-0'
// Product name: 'font-display text-sm font-medium text-brand-navy truncate'
// Stars row: inline gold stars (w-3 h-3) + '(5.0)' in gray-400 text-xs
// "See More" link: 'font-body text-xs text-brand-gold hover:underline'
```

#### Features Strip — Detailed Spec

Dark navy strip with 3 feature blocks.

```tsx
// Strip
'py-14 bg-brand-navy'

// Inner grid — divided by faint lines on desktop
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
'grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x md:divide-white/10'

// Feature block
'flex flex-col items-center text-center px-8'

// Icon container
'w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-4'
// Icon: w-5 h-5, text-brand-gold

// Feature title
'font-display text-lg font-medium text-brand-cream mb-2'

// Feature description
'font-body text-sm text-brand-cream/60 leading-relaxed max-w-[200px]'
```

Features (in order):
1. `MapPin` · "Convenient Location" · "Visit us in a welcoming space designed for nail care and relaxation."
2. `Sparkles` · "Expert Nail Artists" · "Skilled professionals who perfect every detail, from shaping to finishing."
3. `Palette` · "Creative Nail Designs" · "Classic styles or bold art — we craft looks that match your personality."

#### About / Brand Story — Detailed Spec

```tsx
// Section
'py-20 bg-brand-cream overflow-hidden'

// Inner grid — collage left, text right
'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
'grid grid-cols-1 lg:grid-cols-2 gap-16 items-center'

// Left: render <CollageImageBlock /> (§9.17)

// Right: text column
// Overline
'font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-3'
// Text: "About Lawluxe"

// Heading
'font-display text-3xl lg:text-4xl font-semibold text-brand-navy leading-tight mb-5'
// Text: "Nails That Shine With Expert Care And True Artistic Creativity"

// Body paragraph 1
'font-body text-base text-gray-500 leading-relaxed mb-4'

// Body paragraph 2
'font-body text-base text-gray-500 leading-relaxed mb-8'

// CTA: secondary button [More About Us →]
```

### 10.2 Shop

```
┌────────────────────────────────────────────────┐
│ NAVBAR                                         │
├────────────────────────────────────────────────┤
│ Page header (py-12, bg: white)                 │
│ "Our Collection" — centred, display-xl         │
├────────────────────────────────────────────────┤
│ Sticky category filter bar (top: 64px)         │
│ [ All ] [ Press-On ] [ Kits ] [ Custom ] ...   │
├────────────────────────────────────────────────┤
│ Product grid (py-12)                           │
│ 4 columns desktop · 3 tablet · 2 mobile        │
├────────────────────────────────────────────────┤
│ FOOTER                                         │
└────────────────────────────────────────────────┘
```

Category filter bar is `sticky top-[64px] bg-brand-cream/95 backdrop-blur-md z-30 py-3 border-b border-gray-200`.

### 10.3 Product Detail

```
┌──────────────────────────────────────────────────────┐
│ NAVBAR                                               │
├──────────────────────────────────────────────────────┤
│ Breadcrumb: Home / Shop / Product Name              │
├─────────────────────────┬────────────────────────────┤
│                         │  Category overline          │
│  Image gallery          │  Product name (display-xl)  │
│  - Main image (4/5)     │  Price (display-md, gold)   │
│  - 4 thumbnails below   │                             │
│                         │  ── Customisation Picker ── │
│                         │                             │
│                         │  Updated price total        │
│                         │                             │
│                         │  [Add to Cart] (primary lg) │
│                         │                             │
│                         │  Description (body-md)      │
├─────────────────────────┴────────────────────────────┤
│ Related Products (4-col grid)                        │
├──────────────────────────────────────────────────────┤
│ FOOTER                                               │
└──────────────────────────────────────────────────────┘
```

Left column width: `55%`. Right column: `45%`. On mobile: stacked, image first.

### 10.4 Cart

```
┌──────────────────────────────────────────────────────┐
│ NAVBAR                                               │
├─────────────────────────────┬────────────────────────┤
│  Cart Items (flex-1)        │  Order Summary (sticky) │
│  ─────────────────          │  ──────────────────     │
│  CartItem ×N                │  Subtotal               │
│                             │  ────────               │
│                             │  Customer Name *        │
│                             │  Phone Number *         │
│                             │                         │
│                             │  [Send via WhatsApp]    │
│                             │  (full width)           │
└─────────────────────────────┴────────────────────────┘
```

Order summary sidebar is `sticky top-[80px]`. On mobile: cart items stack above, order summary below.

Empty cart state: centred illustration/icon, "Your cart is empty", [Browse Shop] button.

### 10.5 Booking

```
┌──────────────────────────────────────────────────────┐
│ NAVBAR                                               │
├──────────────────────────────────────────────────────┤
│ Page header: "Book a Session"                        │
├───────────────────────────────┬──────────────────────┤
│  Step 1: Choose Service       │  Booking Summary     │
│  Service picker (radio cards) │  (sticky sidebar)    │
│                               │  Service             │
│  Step 2: Pick a Slot          │  Date & Time         │
│  Date tabs + time slots       │  ────────            │
│                               │  Name                │
│  Step 3: Your Details         │  Phone               │
│  Name + phone + notes form    │  ────────            │
│                               │  [Confirm Booking]   │
└───────────────────────────────┴──────────────────────┘
```

Service radio cards:
```tsx
// Card (unselected)
'p-4 rounded-lg border border-gray-200 cursor-pointer transition-all duration-150 hover:border-brand-gold'

// Card (selected)
'p-4 rounded-lg border-2 border-brand-gold bg-brand-gold/5'
```

### 10.6 Gallery

```
┌────────────────────────────────────────────────┐
│ NAVBAR                                         │
├────────────────────────────────────────────────┤
│ Hero strip: "Our Work" — minimal, dark bg      │
├────────────────────────────────────────────────┤
│ Masonry grid (3 columns desktop, 2 mobile)     │
│ gap-3, images with hover overlay               │
│ Overlay on hover: brand-navy/60 + "View" text  │
├────────────────────────────────────────────────┤
│ CTA banner: "Love what you see?" [Book Now]    │
├────────────────────────────────────────────────┤
│ FOOTER                                         │
└────────────────────────────────────────────────┘
```

### 10.7 Admin Shell

```
┌──────────────┬─────────────────────────────────────┐
│              │  Admin topbar (h-16)                 │
│   SIDEBAR    │  Page title + breadcrumb             │
│   (w-64)     ├─────────────────────────────────────┤
│              │                                      │
│  Dashboard   │  Page content area                   │
│  Products    │  (p-6 lg:p-8)                        │
│  Orders      │                                      │
│  Schedule    │                                      │
│  Pricing     │                                      │
│              │                                      │
│  ──────────  │                                      │
│  Logout      │                                      │
└──────────────┴─────────────────────────────────────┘
```

Main content area background: `bg-gray-100`. Card surfaces: `bg-white`.

Admin topbar:
```tsx
'h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6'
// Page title: 'font-display text-xl font-medium text-brand-navy'
```

---

## 11. Responsive Breakpoints

Tailwind defaults — use these exactly:

| Breakpoint | Token | Min-width | Usage |
|---|---|---|---|
| Mobile | (default) | 0px | Base styles, single column |
| Small | `sm:` | 640px | 2-column grids, wider padding |
| Medium | `md:` | 768px | 3-column grids, side-by-side layouts |
| Large | `lg:` | 1024px | Desktop layouts, sidebar appears |
| Extra large | `xl:` | 1280px | Max-content constraints |

### Key responsive rules
- The admin sidebar is hidden on screens below `lg:` — show as a drawer on mobile/tablet instead
- The navbar hamburger is shown on screens below `lg:`
- Cart and booking page two-column layouts stack to single column below `lg:`
- Product detail two-column layout stacks below `md:`
- Hero text size scales: `text-4xl md:text-5xl lg:text-7xl`

---

## 12. Accessibility Rules

The AI agent must apply all of the following, no exceptions.

### Images
- Every `<Image />` (next/image) must have a descriptive `alt` prop
- Decorative images: `alt=""`
- Product images: `alt="[Product name] — [short visual description]"`

### Forms
- Every `<input>`, `<select>`, `<textarea>` must have an associated `<label>` via `htmlFor` / `id`
- Required fields: add `aria-required="true"` and a visual `*` marker
- Error states: use `aria-describedby` pointing to the error message element

### Buttons
- Icon-only buttons must have `aria-label` or a visually hidden span
- Disabled buttons must have `aria-disabled="true"` and `disabled` prop

### Focus
- Never remove focus outlines. The focus style is `focus-visible:ring-2 focus-visible:ring-brand-gold`
- Tab order must be logical — do not use `tabIndex` values other than `0` and `-1`

### Semantic HTML
- Use `<nav>` for the navbar
- Use `<main>` for the page content area
- Use `<footer>` for the footer
- Use `<section>` with an `aria-label` for named sections
- Use `<h1>` once per page — subsequent headings follow hierarchy (h2, h3...)

### Colour Contrast
- Body text (`gray-500` on `cream`): minimum 4.5:1 ratio ✓
- Gold on navy (`brand-gold` on `brand-navy`): check and use only for large text (>18px)
- Never use gold text on cream background for body text — the contrast is insufficient

---

## 13. Tailwind Config Reference

Full `tailwind.config.ts` for copy-paste:

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy:        '#1A1A2E',
          'navy-light': '#252540',
          'navy-muted': '#2E2E4A',
          gold:        '#C9A96E',
          'gold-light': '#D9BF94',
          'gold-dark':  '#A8843E',
          cream:       '#FAF8F5',
          'cream-dark': '#F0EDE8',
        },
        gray: {
          100: '#F5F4F1',
          200: '#E8E6E1',
          300: '#CCC9C2',
          400: '#A8A49C',
          500: '#6B6A6A',
          600: '#4A4A4A',
          700: '#333333',
          800: '#1E1E1E',
        },
        status: {
          success:      '#2D6A4F',
          'success-bg': '#EAF4EE',
          warning:      '#B7791F',
          'warning-bg': '#FEF3C7',
          error:        '#C0392B',
          'error-bg':   '#FDEDED',
        },
        whatsapp: {
          DEFAULT: '#25D366',
          dark:    '#1DA851',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body:    ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        sm:        '0 1px 3px rgba(26, 26, 46, 0.06), 0 1px 2px rgba(26, 26, 46, 0.04)',
        md:        '0 4px 16px rgba(26, 26, 46, 0.08), 0 2px 6px rgba(26, 26, 46, 0.05)',
        hover:     '0 8px 24px rgba(26, 26, 46, 0.12), 0 4px 8px rgba(26, 26, 46, 0.06)',
        'gold-glow': '0 0 0 3px rgba(201, 169, 110, 0.25)',
      },
      borderRadius: {
        sm:  '4px',
        md:  '8px',
        lg:  '12px',
        xl:  '16px',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'spring':   'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      transitionDuration: {
        '150': '150ms',
        '250': '250ms',
        '400': '400ms',
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        shimmer:      'shimmer 1.5s infinite linear',
      },
    },
  },
  plugins: [],
}

export default config
```

---

## 14. CSS Custom Properties Reference

Full `app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=DM+Sans:wght@300;400;500&display=swap');

:root {
  /* Brand tokens */
  --color-navy:        #1A1A2E;
  --color-navy-light:  #252540;
  --color-gold:        #C9A96E;
  --color-gold-light:  #D9BF94;
  --color-gold-dark:   #A8843E;
  --color-cream:       #FAF8F5;
  --color-cream-dark:  #F0EDE8;

  /* Semantic */
  --color-text-primary:   #1A1A2E;
  --color-text-secondary: #6B6A6A;
  --color-text-muted:     #A8A49C;
  --color-border:         #E8E6E1;
  --color-bg-primary:     #FAF8F5;

  /* Motion */
  --duration-fast:   150ms;
  --duration-normal: 250ms;
  --duration-slow:   400ms;
  --ease-out:        cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring:     cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* Base styles */
html {
  font-family: var(--font-body), system-ui, sans-serif;
  color: var(--color-text-primary);
  background-color: var(--color-bg-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Scrollbar — subtle, on-brand */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #CCC9C2; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #A8A49C; }

/* Hide scrollbar utility */
.scrollbar-none::-webkit-scrollbar { display: none; }
.scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }

/* Skeleton loading shimmer */
.skeleton {
  background: linear-gradient(90deg, #E8E6E1 25%, #F0EDE8 50%, #E8E6E1 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite linear;
}

/* Focus ring — apply via focus-visible only */
*:focus { outline: none; }
*:focus-visible {
  outline: 2px solid var(--color-gold);
  outline-offset: 2px;
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* Gold underline link style */
.link-gold {
  text-decoration: underline;
  text-decoration-color: transparent;
  text-underline-offset: 3px;
  transition: text-decoration-color var(--duration-fast);
}
.link-gold:hover {
  text-decoration-color: var(--color-gold);
}
```