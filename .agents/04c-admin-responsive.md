# Lawluxe Nails — Admin Responsive Layout Prompt
# Collapsible Sidebar + Full Admin Responsiveness

---

## YOUR ROLE

You are fixing the admin dashboard to be fully responsive. The sidebar currently sits permanently fixed on the left at 256px wide (w-64) with no way to close it on mobile. This prompt makes the sidebar collapsible on all screen sizes and ensures every admin page is usable at 375px, 768px, and 1280px.

**Only modify files inside `app/admin/`, `components/admin/`, and the admin layout. Do not touch any public-facing pages.**

---

## ABSOLUTE RULES

1. **`'use client'` is the first line** of every component using hooks
2. **Never use `@apply` in CSS** — all Tailwind in JSX `className` props only
3. **`pnpm tsc --noEmit` after every task** — fix all errors before continuing
4. **Do not change** `tailwind.config.ts`, `globals.css`, or any public pages

---

## WHAT THIS PROMPT BUILDS

- A context-based sidebar state (`open`/`closed`) shared between the sidebar and layout
- On **desktop (lg+):** sidebar is always visible, can be collapsed to icon-only rail (w-16) with a toggle button
- On **mobile/tablet (below lg):** sidebar is hidden by default, opens as a full overlay drawer when hamburger is tapped, closes on backdrop click or nav item click
- A topbar with a hamburger/toggle button on all screen sizes
- Every admin panel page gets responsive table handling (horizontal scroll on mobile) and responsive form drawers (full-screen on mobile)

---

## TASK 1 — Create `components/admin/AdminSidebarContext.tsx`

This context holds the open/collapsed state so the sidebar, topbar, and layout can all share it without prop drilling.

```typescript
// components/admin/AdminSidebarContext.tsx
'use client'

import { createContext, useContext, useState, useCallback } from 'react'

interface SidebarContextType {
  open:         boolean   // mobile drawer open
  collapsed:    boolean   // desktop collapsed to icon rail
  toggleOpen:   () => void
  toggleCollapse: () => void
  closeDrawer:  () => void
}

const SidebarContext = createContext<SidebarContextType>({
  open:           false,
  collapsed:      false,
  toggleOpen:     () => {},
  toggleCollapse: () => {},
  closeDrawer:    () => {},
})

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [open,      setOpen]      = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const toggleOpen     = useCallback(() => setOpen((v) => !v),      [])
  const toggleCollapse = useCallback(() => setCollapsed((v) => !v), [])
  const closeDrawer    = useCallback(() => setOpen(false),           [])

  return (
    <SidebarContext.Provider value={{ open, collapsed, toggleOpen, toggleCollapse, closeDrawer }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  return useContext(SidebarContext)
}
```

---

## TASK 2 — Rebuild `components/admin/AdminSidebar.tsx`

Completely replace the existing file. This version handles both mobile drawer mode and desktop collapsed mode.

```typescript
// components/admin/AdminSidebar.tsx
'use client'

import Link       from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut }     from 'next-auth/react'
import {
  LayoutDashboard, Package, ShoppingCart, Calendar, BookOpen,
  Image, Users, Star, Wrench, DollarSign, HelpCircle, MapPin,
  LogOut, X, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { cn }          from '@/lib/utils'
import { useSidebar }  from './AdminSidebarContext'

const navItems = [
  { label: 'Dashboard',    href: '/admin',              icon: LayoutDashboard },
  { label: 'Products',     href: '/admin/products',     icon: Package         },
  { label: 'Orders',       href: '/admin/orders',       icon: ShoppingCart    },
  { label: 'Schedule',     href: '/admin/schedule',     icon: Calendar        },
  { label: 'Bookings',     href: '/admin/bookings',     icon: BookOpen        },
  { label: 'Gallery',      href: '/admin/gallery',      icon: Image           },
  { label: 'Specialists',  href: '/admin/specialists',  icon: Users           },
  { label: 'Testimonials', href: '/admin/testimonials', icon: Star            },
  { label: 'Services',     href: '/admin/services',     icon: Wrench          },
  { label: 'Pricing',      href: '/admin/pricing',      icon: DollarSign      },
  { label: 'FAQs',         href: '/admin/faqs',         icon: HelpCircle      },
  { label: 'Location',     href: '/admin/location',     icon: MapPin          },
]

export default function AdminSidebar() {
  const pathname                              = usePathname()
  const { open, collapsed, toggleCollapse, closeDrawer } = useSidebar()

  function isActive(href: string) {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  const sidebarWidth = collapsed ? 'lg:w-16' : 'lg:w-64'

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo area */}
      <div className={cn(
        'flex items-center border-b border-white/10 flex-shrink-0',
        collapsed ? 'px-3 py-5 justify-center' : 'px-6 py-5 justify-between',
      )}>
        {!collapsed && (
          <div>
            <p className="font-display text-base font-semibold text-brand-cream tracking-tight leading-tight">
              Lawluxe Nails
            </p>
            <p className="font-body text-xs text-brand-cream/40 mt-0.5">Admin</p>
          </div>
        )}
        {/* Desktop collapse toggle */}
        <button
          onClick={toggleCollapse}
          className="hidden lg:flex items-center justify-center w-7 h-7 rounded-md text-brand-cream/40 hover:text-brand-cream hover:bg-white/10 transition-colors duration-150 flex-shrink-0"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
        {/* Mobile close button */}
        <button
          onClick={closeDrawer}
          className="lg:hidden flex items-center justify-center w-7 h-7 rounded-md text-brand-cream/40 hover:text-brand-cream hover:bg-white/10 transition-colors duration-150"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Nav items */}
      <nav
        className="flex-1 overflow-y-auto py-3 scrollbar-none"
        aria-label="Admin navigation"
      >
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={closeDrawer}
              title={collapsed ? label : undefined}
              className={cn(
                'flex items-center gap-3 font-body text-sm font-medium transition-colors duration-150 mb-0.5',
                collapsed
                  ? 'mx-1.5 px-0 py-2.5 rounded-md justify-center'
                  : 'mx-3 px-3 py-2.5 rounded-md',
                active
                  ? 'text-brand-navy bg-brand-gold'
                  : 'text-brand-cream/60 hover:text-brand-cream hover:bg-white/5',
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className={cn(
        'border-t border-white/10 flex-shrink-0',
        collapsed ? 'px-1.5 py-4' : 'px-6 py-4',
      )}>
        <button
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
          title={collapsed ? 'Sign Out' : undefined}
          className={cn(
            'flex items-center gap-3 font-body text-sm font-medium text-brand-cream/60 hover:text-brand-cream transition-colors duration-150 w-full',
            collapsed ? 'justify-center' : '',
          )}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* ── Desktop sidebar ─────────────────────────────────────── */}
      <aside className={cn(
        'hidden lg:flex flex-col fixed left-0 top-0 h-full bg-brand-navy z-30 transition-all duration-200',
        sidebarWidth,
      )}>
        <SidebarContent />
      </aside>

      {/* ── Mobile overlay backdrop ──────────────────────────────── */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-brand-navy/60 backdrop-blur-sm"
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile drawer ────────────────────────────────────────── */}
      <aside className={cn(
        'lg:hidden fixed left-0 top-0 h-full w-72 bg-brand-navy z-50 flex flex-col transition-transform duration-200 ease-in-out shadow-xl',
        open ? 'translate-x-0' : '-translate-x-full',
      )}>
        <SidebarContent />
      </aside>
    </>
  )
}
```

---

## TASK 3 — Build `components/admin/AdminTopbar.tsx`

The topbar shows on all screen sizes. It has:
- Hamburger (mobile) / collapse toggle (desktop) on the left
- Page title in the centre/left
- Admin avatar/email on the right

```typescript
// components/admin/AdminTopbar.tsx
'use client'

import { usePathname } from 'next/navigation'
import { Menu }        from 'lucide-react'
import { useSidebar }  from './AdminSidebarContext'

// Map path → page title
const pageTitles: Record<string, string> = {
  '/admin':               'Dashboard',
  '/admin/products':      'Products',
  '/admin/orders':        'Orders',
  '/admin/schedule':      'Schedule',
  '/admin/bookings':      'Bookings',
  '/admin/gallery':       'Gallery',
  '/admin/specialists':   'Specialists',
  '/admin/testimonials':  'Testimonials',
  '/admin/services':      'Services',
  '/admin/pricing':       'Pricing',
  '/admin/faqs':          'FAQs',
  '/admin/location':      'Location & Hours',
}

export default function AdminTopbar() {
  const pathname  = usePathname()
  const { toggleOpen } = useSidebar()

  const title = pageTitles[pathname] ?? 'Admin'

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 gap-4 sticky top-0 z-20 shadow-sm">
      {/* Hamburger — mobile only */}
      <button
        onClick={toggleOpen}
        className="lg:hidden flex items-center justify-center w-9 h-9 rounded-md text-gray-500 hover:text-brand-navy hover:bg-gray-100 transition-colors duration-150 flex-shrink-0"
        aria-label="Open navigation menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      <h1 className="font-display text-lg font-medium text-brand-navy flex-1 truncate">
        {title}
      </h1>

      {/* Admin badge */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-brand-navy flex items-center justify-center">
          <span className="font-body text-xs font-medium text-brand-cream">A</span>
        </div>
        <span className="hidden sm:block font-body text-xs text-gray-500">Admin</span>
      </div>
    </header>
  )
}
```

---

## TASK 4 — Rebuild `app/admin/layout.tsx`

Replace the existing admin layout with the full responsive shell.

```typescript
// app/admin/layout.tsx
import { getServerSession } from 'next-auth'
import { authOptions }       from '@/lib/auth'
import { redirect }          from 'next/navigation'
import { SidebarProvider }   from '@/components/admin/AdminSidebarContext'
import AdminSidebar          from '@/components/admin/AdminSidebar'
import AdminTopbar           from '@/components/admin/AdminTopbar'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session || (session.user as any)?.role !== 'admin') {
    redirect('/admin/login')
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-gray-100">

        {/* Sidebar — handles both desktop and mobile internally */}
        <AdminSidebar />

        {/* Main content — shifts right on desktop to clear the sidebar */}
        {/* Uses a CSS variable approach via Tailwind arbitrary values */}
        <div className="lg:pl-64 transition-all duration-200" id="admin-main">
          <AdminTopbar />
          <main className="p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}
```

**Important:** Because the sidebar width changes when collapsed (w-64 → w-16), add a script to dynamically update the `lg:pl` on the main div. The simplest approach that avoids complex state sharing between server and client is to use a `useEffect` in a wrapper. Replace the `<div className="lg:pl-64 ...">` approach with a client wrapper:

Create `components/admin/AdminMainContent.tsx`:

```typescript
// components/admin/AdminMainContent.tsx
'use client'

import { useSidebar } from './AdminSidebarContext'
import AdminTopbar    from './AdminTopbar'
import { cn }         from '@/lib/utils'

export default function AdminMainContent({
  children,
}: {
  children: React.ReactNode
}) {
  const { collapsed } = useSidebar()

  return (
    <div className={cn(
      'transition-all duration-200',
      'lg:pl-64',
      collapsed && 'lg:pl-16',
    )}>
      <AdminTopbar />
      <main className="p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  )
}
```

Now update `app/admin/layout.tsx` to use this component:

```typescript
// app/admin/layout.tsx  (final version)
import { getServerSession }  from 'next-auth'
import { authOptions }        from '@/lib/auth'
import { redirect }           from 'next/navigation'
import { SidebarProvider }    from '@/components/admin/AdminSidebarContext'
import AdminSidebar           from '@/components/admin/AdminSidebar'
import AdminMainContent       from '@/components/admin/AdminMainContent'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session || (session.user as any)?.role !== 'admin') {
    redirect('/admin/login')
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-gray-100">
        <AdminSidebar />
        <AdminMainContent>
          {children}
        </AdminMainContent>
      </div>
    </SidebarProvider>
  )
}
```

---

## TASK 5 — Make all admin tables horizontally scrollable on mobile

Every admin page that has a `<table>` must be wrapped in a `overflow-x-auto` container. Check all these files and ensure the table wrapper looks like this:

```typescript
// Pattern to apply to every admin table
<div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
  <div className="overflow-x-auto">
    <table className="w-full text-left border-collapse min-w-[640px]">
      {/* thead and tbody */}
    </table>
  </div>
</div>
```

The key addition is `min-w-[640px]` on the `<table>` itself — this prevents the table from collapsing on narrow screens and lets the outer `overflow-x-auto` handle scrolling instead.

Open each file and add `min-w-[640px]` to the `<table>` tag:

- `app/admin/products/page.tsx`
- `app/admin/orders/page.tsx`
- `app/admin/bookings/page.tsx`
- `app/admin/schedule/page.tsx`
- `app/admin/testimonials/page.tsx`
- `app/admin/faqs/page.tsx`
- `app/admin/pricing/page.tsx` (the inner tables per category)

---

## TASK 6 — Make form drawers full-screen on mobile

Every admin panel uses a right-side drawer for create/edit forms. The current drawer is `max-w-lg` which is too wide on mobile. Update every drawer to be full-width on mobile and max-width on desktop.

Find every instance of the drawer wrapper in admin page files. It currently looks like:

```typescript
// CURRENT — too wide on mobile
<div className="w-full max-w-lg bg-white h-full overflow-y-auto shadow-xl">
```

Replace with:

```typescript
// FIXED — full screen on mobile, max-w-lg on desktop
<div className="w-full sm:max-w-lg bg-white h-full overflow-y-auto shadow-xl">
```

Apply this change to every drawer in:
- `app/admin/products/page.tsx`
- `app/admin/specialists/page.tsx`
- `app/admin/testimonials/page.tsx`
- `app/admin/services/page.tsx`
- `app/admin/faqs/page.tsx`

---

## TASK 7 — Make dashboard stat cards stack on mobile

Open `app/admin/page.tsx`. The stat cards grid is currently:

```typescript
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
```

This is already responsive. Verify it — if the grid has `grid-cols-4` without the responsive prefix, fix it to:

```typescript
className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
```

Also ensure the recent orders table has `min-w-[640px]` on the `<table>` element (same as Task 5).

---

## TASK 8 — Make the gallery grid responsive

Open `app/admin/gallery/page.tsx`. The gallery grid currently uses:

```typescript
className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
```

This is good. Verify it is exactly this — if it's only `grid-cols-4` with no responsive prefixes, fix it.

Also ensure the upload area stacks on mobile. The upload section has `flex-col sm:flex-row` — verify this is present.

---

## TASK 9 — Make the schedule and pricing panels mobile-friendly

### Schedule add-slot form

Open `app/admin/schedule/page.tsx`. The add-slot form grid is:

```typescript
className="grid grid-cols-2 md:grid-cols-4 gap-4"
```

Change to:

```typescript
className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4"
```

### Pricing inline rows

Open `app/admin/pricing/page.tsx`. The price input row is a flex row. On mobile the inputs can be too small. Wrap each pricing card in a `overflow-x-auto` and add `min-w-[500px]` to the inner table. The pattern is the same as Task 5.

Also, the "Add Row" inline form inputs should stack on mobile. Change the row wrapper from:

```typescript
<tr className="border-b border-gray-50 bg-brand-cream/40">
  <td className="px-4 py-3"><input ... className={`${inputClass} w-full`} /></td>
  <td className="px-4 py-3"><input ... className={`${inputClass} w-28`} /></td>
```

The `w-28` on the duration and price inputs is fine for desktop — the table scroll handles mobile.

---

## TASK 10 — Make the location admin page stack on mobile

Open `app/admin/location/page.tsx`. The page has `max-w-3xl` which is good. Check that the grid in the "Business Info" section and "Address" section are already responsive:

```typescript
// Business Info grid — verify this exists
className="grid grid-cols-1 sm:grid-cols-2 gap-4"

// Address grid — verify this exists
className="grid grid-cols-1 sm:grid-cols-2 gap-4"
```

Also make the opening hours rows stack on very small screens. The current layout is `flex gap-3 items-center`. On 375px screens the day input + hours input + delete button is tight. Update to:

```typescript
// Hours row — each row
<div key={idx} className="flex flex-col sm:flex-row gap-2 sm:items-center">
  <input
    value={row.day}
    onChange={(e) => updateHours(idx, 'day', e.target.value)}
    className="w-full sm:w-32 px-3 py-2 rounded-md border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold"
    placeholder="Monday"
  />
  <input
    value={row.hours}
    onChange={(e) => updateHours(idx, 'hours', e.target.value)}
    className="flex-1 px-3 py-2 rounded-md border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold"
    placeholder="9:00am – 6:00pm or Closed"
  />
  <button
    onClick={() => removeHoursRow(idx)}
    className="self-end sm:self-auto p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150"
  >
    <Trash2 className="w-4 h-4" />
  </button>
</div>
```

---

## TASK 11 — Add responsive specialist cards

Open `app/admin/specialists/page.tsx`. The specialist card grid is:

```typescript
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
```

Verify this is exactly correct. If it's `grid-cols-3` without responsive prefixes, fix it.

---

## TASK 12 — TypeScript check and verify

```bash
pnpm tsc --noEmit
```

Fix any errors. Common issues:
- `useSidebar` imported from wrong path
- `collapsed` prop not passed correctly between components
- Missing `cn` import in new files

Once TypeScript passes, run the dev server and test responsiveness:

```bash
pnpm dev
```

**Desktop (1280px+):**
- [ ] Sidebar visible on left at full width (w-64)
- [ ] ChevronLeft button in sidebar header collapses sidebar to icon rail (w-16)
- [ ] When collapsed, only icons shown — hover shows tooltip via `title` attribute
- [ ] ChevronRight button expands sidebar back
- [ ] Main content shifts left/right smoothly when sidebar collapses/expands
- [ ] All nav items still navigable when collapsed

**Tablet (768px):**
- [ ] Sidebar hidden — hamburger button shows in topbar
- [ ] Tap hamburger → sidebar slides in from left as drawer
- [ ] Backdrop overlay appears — tap it → drawer closes
- [ ] Tap any nav item → drawer closes and navigates
- [ ] All admin tables scroll horizontally when content is wide

**Mobile (375px):**
- [ ] Hamburger in topbar opens full drawer
- [ ] Drawer is 288px wide (w-72), allowing content peek-through showing backdrop
- [ ] Form drawers are full-screen (no max-w clipping)
- [ ] Stat cards stack 1 per row
- [ ] Dashboard recent orders table scrolls horizontally
- [ ] Schedule add-slot form stacks 1 per row
- [ ] Gallery grid shows 2 columns
- [ ] Location opening hours rows stack vertically

```bash
git add .
git commit -m "feat: admin responsive sidebar — collapsible desktop, mobile drawer, responsive panels"
git push origin main
```

---

## VERIFICATION CHECKLIST

- [ ] Desktop: sidebar visible, collapse toggle works, content shifts
- [ ] Tablet (768px): no sidebar visible, hamburger opens drawer
- [ ] Mobile (375px): hamburger opens full drawer, all panels usable
- [ ] All tables scroll horizontally on small screens
- [ ] Form drawers are full-screen on mobile
- [ ] Dashboard stat cards stack on mobile
- [ ] Closing sidebar on mobile: backdrop click works, nav item click closes drawer
- [ ] Sign Out still works from collapsed sidebar (icon only)
- [ ] `pnpm tsc --noEmit` — zero errors
- [ ] Vercel deploys successfully