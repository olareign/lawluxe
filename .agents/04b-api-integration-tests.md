# Lawluxe Nails — API & Integration Test Prompt
# Pre-Phase 5 Quality Gate

---

## YOUR ROLE

You are a QA engineer testing the Lawluxe Nails API and frontend integration before production launch. Your job is to systematically test every endpoint, every auth rule, every DB read/write, and every user-facing flow — and fix every failure you find.

This is not a phase build prompt. You do not write new features. You find and fix broken things.

**You stop at the end and report a full pass/fail summary. You do not proceed until every test passes.**

---

## HOW TO TEST

You have two tools:

**1. `curl` in the terminal** — for direct API testing without a browser  
**2. The browser at `localhost:3000`** — for end-to-end user flow testing

For curl tests, the dev server must be running:
```bash
pnpm dev 2>&1 | grep -v "MallocStackLogging" &
```

Wait for `✓ Ready` before running any curl commands.

**Recording results:** For every test below, write the result inline as one of:
- `✅ PASS` — behaved exactly as expected
- `❌ FAIL` — unexpected response, error, or crash — then immediately fix it before continuing
- `⚠️ WARN` — works but something is slightly off (log it, fix at end)

**Fix-first rule:** If a test fails, stop, diagnose the root cause, fix the file, restart the server, re-run the test until it passes, then continue to the next test. Never skip a failing test.

---

## SECTION 1 — Server Health

### TEST 1.1 — Dev server starts clean

```bash
pnpm dev 2>&1 | grep -E "(error|Error|Ready)" | head -20
```

**Expected:** One line containing `✓ Ready` and zero lines containing `error` or `Error`.  
**Fail if:** Any compilation error, missing module, or type error appears.

### TEST 1.2 — TypeScript compiles clean

```bash
pnpm tsc --noEmit 2>&1
```

**Expected:** No output (zero errors).  
**Fail if:** Any error lines appear.

### TEST 1.3 — Homepage loads

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
```

**Expected:** `200`

### TEST 1.4 — Build compiles

```bash
pnpm run build 2>&1 | tail -20
```

**Expected:** `✓ Compiled successfully` or similar success message with zero errors.  
**Fail if:** Any build error appears.

---

## SECTION 2 — Public API Routes (No Auth Required)

These endpoints must return data without any session cookie.

### TEST 2.1 — GET /api/products

```bash
curl -s http://localhost:3000/api/products | head -c 200
```

**Expected:** JSON array `[...]` (empty array `[]` is fine if no products exist yet).  
**Fail if:** Non-JSON response, 4xx, or 5xx.

### TEST 2.2 — GET /api/slots

```bash
curl -s http://localhost:3000/api/slots | head -c 200
```

**Expected:** JSON array of available future slots.  
**Fail if:** Non-JSON, 4xx, or 5xx.

### TEST 2.3 — GET /api/gallery

```bash
curl -s http://localhost:3000/api/gallery | head -c 200
```

**Expected:** JSON array (empty `[]` is fine).  
**Fail if:** Non-JSON, 4xx, or 5xx.

### TEST 2.4 — GET /api/specialists

```bash
curl -s http://localhost:3000/api/specialists | head -c 200
```

**Expected:** JSON array.  
**Fail if:** Non-JSON, 4xx, or 5xx.

### TEST 2.5 — GET /api/testimonials

```bash
curl -s http://localhost:3000/api/testimonials | head -c 200
```

**Expected:** JSON array.  
**Fail if:** Non-JSON, 4xx, or 5xx.

### TEST 2.6 — GET /api/services

```bash
curl -s http://localhost:3000/api/services | head -c 200
```

**Expected:** JSON array with at least 4 items (seeded in Phase 2C).  
**Fail if:** Empty array, non-JSON, 4xx, or 5xx.

### TEST 2.7 — GET /api/faqs

```bash
curl -s http://localhost:3000/api/faqs | head -c 200
```

**Expected:** JSON array with at least 8 items (seeded in Phase 2C).  
**Fail if:** Empty array, non-JSON, 4xx, or 5xx.

### TEST 2.8 — GET /api/pricing

```bash
curl -s http://localhost:3000/api/pricing | head -c 200
```

**Expected:** JSON array with at least 14 items (seeded in Phase 2C).  
**Fail if:** Empty array, non-JSON, 4xx, or 5xx.

### TEST 2.9 — GET /api/location

```bash
curl -s http://localhost:3000/api/location | head -c 300
```

**Expected:** A single JSON object (not an array) containing `business_name`, `address_line1`, `opening_hours`.  
**Fail if:** Empty object `{}`, array, non-JSON, 4xx, or 5xx.

---

## SECTION 3 — Auth Protection (Unauthenticated Requests Must Be Rejected)

These endpoints must return 401 when called without a session.

### TEST 3.1 — POST /api/register blocks missing fields

```bash
curl -s -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"","email":"","password":""}' | python3 -m json.tool
```

**Expected:** `{"error": "Name, email, and password are required."}` with HTTP 400.  

Add `-w "\nHTTP:%{http_code}"` to check the status code:
```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"","email":"","password":""}' && cat /tmp/r.json
```
**Expected:** `400` + error message.

### TEST 3.2 — POST /api/orders requires valid payload

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{}' && echo && cat /tmp/r.json
```

**Expected:** `400` — missing required fields error.

### TEST 3.3 — POST /api/bookings requires session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"service_type":"manicure","slot_id":"fake","customer_name":"Test","customer_phone":"0800"}' \
  && echo && cat /tmp/r.json
```

**Expected:** `401` — "You must be logged in to book."

### TEST 3.4 — POST /api/products requires admin session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","slug":"test","category":"press-on","base_price":1000}' \
  && echo && cat /tmp/r.json
```

**Expected:** `401` — "Unauthorised"

### TEST 3.5 — PATCH /api/orders/[id] requires admin session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X PATCH http://localhost:3000/api/orders/fake-id \
  -H "Content-Type: application/json" \
  -d '{"status":"confirmed"}' \
  && echo && cat /tmp/r.json
```

**Expected:** `401`

### TEST 3.6 — PATCH /api/bookings/[id] requires admin session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X PATCH http://localhost:3000/api/bookings/fake-id \
  -H "Content-Type: application/json" \
  -d '{"status":"confirmed"}' \
  && echo && cat /tmp/r.json
```

**Expected:** `401`

### TEST 3.7 — POST /api/gallery requires admin session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/gallery \
  -H "Content-Type: application/json" \
  -d '{"cloudinary_url":"https://example.com/img.jpg"}' \
  && echo && cat /tmp/r.json
```

**Expected:** `401`

### TEST 3.8 — POST /api/services requires admin session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/services \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","description":"Test"}' \
  && echo && cat /tmp/r.json
```

**Expected:** `401`

### TEST 3.9 — POST /api/faqs requires admin session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/faqs \
  -H "Content-Type: application/json" \
  -d '{"question":"Q","answer":"A"}' \
  && echo && cat /tmp/r.json
```

**Expected:** `401`

### TEST 3.10 — POST /api/pricing requires admin session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/pricing \
  -H "Content-Type: application/json" \
  -d '{"category":"Manicure","name":"Test","price":5000}' \
  && echo && cat /tmp/r.json
```

**Expected:** `401`

### TEST 3.11 — PATCH /api/location requires admin session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X PATCH http://localhost:3000/api/location \
  -H "Content-Type: application/json" \
  -d '{"city":"Abuja"}' \
  && echo && cat /tmp/r.json
```

**Expected:** `401`

### TEST 3.12 — GET /api/upload requires session

```bash
curl -s -o /tmp/r.json -w "%{http_code}" http://localhost:3000/api/upload \
  && echo && cat /tmp/r.json
```

**Expected:** `401` — should not expose Cloudinary signed params to unauthenticated users.

---

## SECTION 4 — Page Route Protection (Middleware)

Test that the middleware correctly redirects unauthenticated users.

### TEST 4.1 — /booking redirects to login

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/booking
```

**Expected:** `307` or `302` (redirect).

Also check the redirect location:
```bash
curl -s -I http://localhost:3000/booking | grep -i location
```

**Expected:** `Location: http://localhost:3000/login?next=/booking`

### TEST 4.2 — /admin redirects to /admin/login

```bash
curl -s -I http://localhost:3000/admin | grep -i location
```

**Expected:** `Location: http://localhost:3000/admin/login`

### TEST 4.3 — /admin/products redirects to /admin/login

```bash
curl -s -I http://localhost:3000/admin/products | grep -i location
```

**Expected:** `Location: http://localhost:3000/admin/login`

### TEST 4.4 — Public pages are accessible without auth

```bash
for path in "/" "/shop" "/gallery" "/about" "/services" "/reviews" "/faq" "/location" "/pricing"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000$path")
  echo "$path → $code"
done
```

**Expected:** Every path returns `200`.  
**Fail if:** Any path returns 3xx, 4xx, or 5xx.

---

## SECTION 5 — Customer Registration Flow

### TEST 5.1 — Register with short password

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"short@test.com","password":"abc"}' \
  && echo && cat /tmp/r.json
```

**Expected:** `400` + `{"error": "Password must be at least 8 characters."}`

### TEST 5.2 — Register a valid new customer

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"QA Test User","email":"qa_test_'$(date +%s)'@lawluxe.test","password":"testpass123"}' \
  && echo && cat /tmp/r.json
```

**Expected:** `201` + `{"ok": true}`  
Note: The email uses a timestamp to avoid duplicates on re-runs.

### TEST 5.3 — Register duplicate email

Using the same email as TEST 5.2 (run it again with the same email):
```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"QA Test User","email":"duplicate@lawluxe.test","password":"testpass123"}' \
  && echo && cat /tmp/r.json
```

Run the same command twice. Second run should return:  
**Expected (second run):** `409` + `{"error": "An account with this email already exists."}`

### TEST 5.4 — Register page renders in browser

Open `localhost:3000/register` in browser.  
**Expected:**
- White card, no navbar, no footer
- "Lawluxe Nails" heading (Playfair serif)
- 4 fields: Full Name, Email, Password, Confirm Password
- "Create Account" button
- "Already have an account? Sign in" link → navigates to `/login`

### TEST 5.5 — Register form validates client-side

In the register form:
- Submit with mismatched passwords → error "Passwords do not match."
- Submit with password less than 8 chars → error "Password must be at least 8 characters."
- Both errors appear in red below the button, without a page reload.

---

## SECTION 6 — Customer Login Flow

### TEST 6.1 — Login page renders correctly

Open `localhost:3000/login`.  
**Expected:**
- White card, no navbar, no footer
- "Lawluxe Nails" heading
- "Welcome back" subtitle (not booking-specific)
- Email + password fields
- "Sign In" button
- "Don't have an account? Create one free" link

### TEST 6.2 — Login with wrong credentials

Enter wrong email/password → click Sign In.  
**Expected:** Red error "Invalid email or password. Please try again." — page does NOT redirect.

### TEST 6.3 — Login with valid credentials

Use the credentials registered in TEST 5.2.  
**Expected:** Redirects to `/` (homepage).

### TEST 6.4 — Login redirect with ?next param

Open `localhost:3000/login?next=/booking` in browser.  
**Expected:**
- Subtitle changes to "Sign in to book your appointment"
- After successful login → redirects to `/booking` (not homepage)

### TEST 6.5 — ?registered=1 banner

Open `localhost:3000/login?registered=1`.  
**Expected:** Green banner "Account created! Please sign in below." appears above the form.

---

## SECTION 7 — WhatsApp Order Flow (No Auth)

This test requires a product to exist. If no products are in the DB, skip to TEST 7.5 and note it.

### TEST 7.1 — POST /api/orders creates an order

```bash
curl -s -o /tmp/r.json -w "%{http_code}" -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "QA Tester",
    "customer_phone": "+2348012345678",
    "items": [{"product":{"id":"test-id","name":"Test Nail Set","slug":"test","category":"press-on","base_price":10000,"images":[],"is_available":true,"is_featured":false,"created_at":"2024-01-01","description":null},"selectedOptions":{},"quantity":1,"unitPrice":10000}],
    "total_price": 10000
  }' && echo && cat /tmp/r.json
```

**Expected:** `201` + `{"orderNumber": "LLN-XXXXX"}` (with a real reference number).

### TEST 7.2 — Order appears in Supabase

Go to Supabase → Table Editor → `orders` table.  
**Expected:** A new row exists with `customer_name = "QA Tester"`, `status = "pending"`, and the `LLN-XXXXX` reference from TEST 7.1.

### TEST 7.3 — GET /api/orders returns orders (public currently, verify it works)

```bash
curl -s http://localhost:3000/api/orders | python3 -m json.tool | head -30
```

**Expected:** JSON array containing the order created in TEST 7.1.

### TEST 7.4 — Cart → WhatsApp flow in browser

1. Go to `/shop` → if products exist, click one → Add to Cart
2. Go to `/cart`
3. Fill Name and Phone → click "Send Order via WhatsApp"
4. **Expected:**
   - WhatsApp opens in a new tab with pre-filled message containing the product, price, customer name/phone, and LLN-XXXXX reference
   - Cart clears after sending
   - New order row appears in Supabase `orders` table

### TEST 7.5 — Cart validation

Go to `/cart` with items → click "Send Order via WhatsApp" with empty Name and Phone.  
**Expected:** Red error messages appear for both fields. WhatsApp does NOT open.

---

## SECTION 8 — Booking Flow (Requires Auth)

### TEST 8.1 — Booking page redirects when not logged in

In a fresh browser (or incognito), go to `localhost:3000/booking`.  
**Expected:** Redirected to `/login?next=/booking`.

### TEST 8.2 — Slots exist in DB

```bash
curl -s http://localhost:3000/api/slots | python3 -m json.tool | head -40
```

**Expected:** At least 7 slots returned (seeded in Phase 3, Task 9).  
**Fail if:** Empty array `[]` — slots were not seeded. If empty, run the seeding SQL from Phase 3 Task 9 again.

### TEST 8.3 — Booking form renders when logged in

Log in as a customer → go to `/booking`.  
**Expected:**
- Page header: "Book a Session" + logged-in email shown
- Step 1: 4 service cards (Manicure, Pedicure, Wig Revamp, Wigging)
- Step 2: Date tabs with available dates
- Step 3: Name (pre-filled from session), phone, notes
- Right column: sticky "Booking Summary" card
- "Confirm Booking" button in summary card

### TEST 8.4 — Booking form validates

Click "Confirm Booking" without selecting service → error "Please select a service."  
Select service, click "Confirm Booking" → error "Please select a time slot."  
Select service + slot, clear name field, click → error "Please enter your name."  

**Expected:** Each error appears inline. Form does NOT submit.

### TEST 8.5 — POST /api/bookings with valid data (browser)

Complete the full booking form: select service → select slot → enter name + phone → click "Confirm Booking".  
**Expected:**
- Success screen replaces form
- LLX-XXXXX reference shown in gold
- "Back to Home" and "Chat on WhatsApp" buttons visible

### TEST 8.6 — Booking saved in Supabase

Go to Supabase → `bookings` table.  
**Expected:** New row with the LLX-XXXXX reference, correct `service_type`, `customer_name`, `customer_phone`, `status = "pending"`.

### TEST 8.7 — Slot marked unavailable after booking

Go to Supabase → `slots` table → find the slot that was just booked.  
**Expected:** `is_available = false`.

### TEST 8.8 — Booked slot no longer appears in booking form

Go back to `/booking` and navigate to the same date.  
**Expected:** The booked time slot is either gone from the grid or shown as unavailable/crossed-out.

---

## SECTION 9 — Admin Auth + Dashboard

### TEST 9.1 — Admin login page renders

Go to `localhost:3000/admin/login`.  
**Expected:** White card with "Lawluxe Nails" heading, "Admin Dashboard" subtitle, email + password fields, "Sign in" button.

### TEST 9.2 — Admin login with wrong credentials

Enter wrong credentials → click Sign in.  
**Expected:** Red error "Invalid email or password." — no redirect.

### TEST 9.3 — Admin login with valid credentials

Enter real admin credentials → click Sign in.  
**Expected:** Redirects to `/admin` showing the full dashboard.

### TEST 9.4 — Admin dashboard shows correct layout

After admin login, check:
- [ ] Sidebar visible on left with 12 nav items (Dashboard through Location)
- [ ] "Dashboard" nav item has gold background (active state)
- [ ] 4 stat cards visible (Total Orders, Pending Bookings, Total Products, Total Customers)
- [ ] Recent orders table visible (may be empty or have the test order from Section 7)
- [ ] "Sign Out" at bottom of sidebar — click it → redirects to `/admin/login`

### TEST 9.5 — Admin session does NOT grant access to customer booking

While logged in as admin, go to `/booking`.  
**Expected:** Booking page renders (admin is authenticated, middleware allows any session on `/booking`). This is correct per the PRD auth rules.

### TEST 9.6 — Customer session does NOT grant access to admin

While logged in as a customer, go to `/admin`.  
**Expected:** Redirected to `/admin/login` — customer role is not `admin`.

---

## SECTION 10 — Admin CRUD: Products

### TEST 10.1 — Products table loads

Go to `/admin/products`.  
**Expected:** Page loads, table shows "No products yet" or existing products. No errors in console.

### TEST 10.2 — Create a product

Click "Add Product" → fill form:
- Name: `QA Test Press-On Set`
- Category: `press-on`
- Base Price: `15000`
- Available: checked
- Featured: checked

Click "Add Product".  
**Expected:**
- Drawer closes
- Product appears in the table
- Row shows name, slug (auto-generated), category, price

### TEST 10.3 — Product appears in shop

Go to `localhost:3000/shop`.  
**Expected:** The "QA Test Press-On Set" product card appears in the grid.

### TEST 10.4 — Featured product appears on homepage

Go to `localhost:3000` and scroll to "Luxe Nail Products" section.  
**Expected:** "QA Test Press-On Set" appears (it was marked as featured in TEST 10.2).

### TEST 10.5 — Edit a product

Back in `/admin/products` → click pencil icon on "QA Test Press-On Set" → change price to `18000` → Save.  
**Expected:** Price updates in table. Go to `/shop` → product detail shows new price.

### TEST 10.6 — Delete a product

Click trash icon on "QA Test Press-On Set" → confirm delete.  
**Expected:** Product removed from table. No longer appears at `/shop`.

---

## SECTION 11 — Admin CRUD: Orders + Bookings

### TEST 11.1 — Orders table shows test order

Go to `/admin/orders`.  
**Expected:** The "QA Tester" order from Section 7 appears with status "pending".

### TEST 11.2 — Update order status

Change status dropdown from "pending" to "confirmed".  
**Expected:** Dropdown updates immediately. Refresh page → status still shows "confirmed". Verify in Supabase `orders` table.

### TEST 11.3 — Bookings table shows test booking

Go to `/admin/bookings`.  
**Expected:** The booking from Section 8 appears with LLX-XXXXX reference, customer name, service type, date/time, status "pending".

### TEST 11.4 — Update booking status

Change status to "confirmed".  
**Expected:** Updates immediately. Verify in Supabase `bookings` table.

---

## SECTION 12 — Admin CRUD: Schedule

### TEST 12.1 — Slots table loads

Go to `/admin/schedule`.  
**Expected:** Seeded slots visible in table with date, time, availability toggle.

### TEST 12.2 — Create a new slot

Click "Add Slot" → set date = tomorrow, start = 14:00, end = 15:00 → click "Add Slot".  
**Expected:** New slot appears in table.

### TEST 12.3 — Toggle slot availability

Click the availability toggle on any slot.  
**Expected:** Toggle switches between "Available" (green) and "Blocked" (grey). Verify in Supabase `slots` table.

### TEST 12.4 — Blocked slot does not appear in booking form

Block a slot that is visible in the booking form. Go to `/booking` → check that date.  
**Expected:** The blocked slot no longer appears in the time grid.

### TEST 12.5 — Delete a slot

Click trash icon on the slot created in TEST 12.2.  
**Expected:** Slot removed from table. Verify not in Supabase.

---

## SECTION 13 — Admin CRUD: Gallery

### TEST 13.1 — Gallery panel loads

Go to `/admin/gallery`.  
**Expected:** Page loads, shows "No gallery images yet" or existing images.

### TEST 13.2 — Upload an image

Click the upload area → select any `.jpg` or `.png` file from your computer.  
**Expected:**
- Preview thumbnail appears
- "Add to Gallery" button becomes enabled
- Click "Add to Gallery" → image appears in grid

### TEST 13.3 — Image appears on public gallery page

Go to `localhost:3000/gallery`.  
**Expected:** Uploaded image appears in the masonry grid. Click it → lightbox opens.

### TEST 13.4 — Image appears in gallery teaser on homepage

Go to `localhost:3000` and scroll to the gallery teaser section.  
**Expected:** The uploaded image now shows as the gallery teaser photo (replacing the Unsplash fallback).

### TEST 13.5 — Delete gallery image

In `/admin/gallery` → hover the image → click delete button → confirm.  
**Expected:** Image removed from grid. No longer appears on `/gallery` or homepage teaser.

---

## SECTION 14 — Admin CRUD: Specialists, Testimonials, Services, FAQs

### TEST 14.1 — Add a specialist

Go to `/admin/specialists` → click "Add Specialist" → fill Name: "QA Specialist", Role: "Nail Artist" → Save.  
**Expected:** Card appears in grid. Go to `localhost:3000` → scroll to Specialists section → "QA Specialist" appears (replacing fallback).

### TEST 14.2 — Toggle testimonial visibility

Go to `/admin/testimonials` → find any testimonial → click the Eye icon to hide it.  
**Expected:** Icon changes to EyeOff. Go to `/reviews` → that testimonial no longer appears.  
Toggle it visible again → reappears on `/reviews`.

### TEST 14.3 — Add a FAQ

Go to `/admin/faqs` → click "Add FAQ" → fill Question: "Is this a test?", Answer: "Yes it is.", Category: "general" → Save.  
**Expected:** Row appears in table. Go to `localhost:3000/faq` → accordion shows "Is this a test?" under "General" section. Click it → opens with answer.

### TEST 14.4 — Edit a service

Go to `/admin/services` → click pencil on "Manicure" → change description → Save.  
**Expected:** New description shown on `/services` page.

---

## SECTION 15 — Admin: Pricing, Location, FAQs

### TEST 15.1 — Edit a price inline

Go to `/admin/pricing` → find "Classic Manicure" under Manicure → click the edit (pencil) icon → change price to `9000` → click ✓ to save.  
**Expected:** Price updates in table. Go to `localhost:3000/pricing` → Classic Manicure now shows ₦9,000.

### TEST 15.2 — Add a price row

In `/admin/pricing` → under Pedicure → click "Add Row" → fill Name: "Luxury Pedicure", Price: `22000`, Duration: "90 mins" → click ✓.  
**Expected:** New row appears. Visible on `/pricing` page.

### TEST 15.3 — Location form saves

Go to `/admin/location` → change "City" to "Abuja" → click "Save Changes".  
**Expected:** "✓ Saved" button confirmation appears. Go to `localhost:3000/location` → city shows "Abuja".  
Reset it back to "Lagos" and save again.

### TEST 15.4 — Map preview renders

In `/admin/location`, confirm the Google Maps embed URL field has a value.  
**Expected:** Iframe map preview renders below the URL field.

### TEST 15.5 — Opening hours update

In `/admin/location` → change Sunday from "Closed" to "By appointment only" → Save.  
**Expected:** Go to `localhost:3000/location` → Sunday row shows "By appointment only".  
Reset back to "Closed" and save.

---

## SECTION 16 — Page Rendering Smoke Tests

Visit every public page and verify it loads with HTTP 200 and no visible errors.

```bash
pages=(
  "/"
  "/shop"
  "/gallery"
  "/about"
  "/services"
  "/reviews"
  "/faq"
  "/location"
  "/pricing"
  "/login"
  "/register"
  "/cart"
)

for page in "${pages[@]}"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000$page")
  echo "$page → $code"
done
```

**Expected:** Every page returns `200`.

Also verify admin pages (must be run as admin in browser):
- `/admin` → dashboard loads, 4 stat cards visible
- `/admin/products` → table loads
- `/admin/orders` → table loads
- `/admin/bookings` → table loads
- `/admin/schedule` → table loads
- `/admin/gallery` → grid loads
- `/admin/specialists` → card grid loads
- `/admin/testimonials` → table loads
- `/admin/services` → card list loads
- `/admin/pricing` → grouped tables load
- `/admin/faqs` → table loads
- `/admin/location` → form loads

---

## SECTION 17 — Console Error Check

Open browser DevTools → Console tab. Visit each page below and note any red errors:

| Page | Console errors? |
|---|---|
| `localhost:3000` | |
| `localhost:3000/shop` | |
| `localhost:3000/cart` | |
| `localhost:3000/booking` (logged in) | |
| `localhost:3000/gallery` | |
| `localhost:3000/faq` | |
| `localhost:3000/location` | |
| `localhost:3000/admin` | |
| `localhost:3000/admin/pricing` | |

**Expected:** Zero red errors on any page.  
**Acceptable:** Yellow warnings (e.g. React hydration warnings from third-party libs, MallocStackLogging on macOS).  
**Fail if:** Any red `Uncaught Error`, `TypeError`, `404 not found` for API calls, or `Failed to fetch`.

---

## SECTION 18 — Mobile Responsiveness Smoke Test

In browser DevTools → toggle device toolbar → set to iPhone SE (375px width). Visit:

- `localhost:3000` → hamburger menu visible, all sections stack correctly
- `localhost:3000/shop` → 2-column product grid
- `localhost:3000/booking` (logged in) → form stacks, slot picker scrollable
- `localhost:3000/faq` → accordion readable
- `localhost:3000/location` → map stacks above contact cards

**Expected:** No horizontal overflow, no text clipped, no buttons out of bounds.  
**Fail if:** Any element extends outside the viewport width.

---

## SECTION 19 — Final TypeScript + Build Gate

```bash
pnpm tsc --noEmit && echo "✅ TypeScript: CLEAN"
pnpm run build && echo "✅ Build: SUCCESS"
```

**Expected:** Both commands complete with no errors.  
**Fail if:** Any TypeScript error or build failure. Fix before proceeding.

---

## SECTION 20 — Cleanup Test Data

Remove any test data created during this testing session to keep the DB clean before Phase 5.

### 20.1 — Remove test orders

In Supabase → SQL Editor:
```sql
delete from orders where customer_name = 'QA Tester';
```

### 20.2 — Remove test customers

```sql
delete from customers where email like '%lawluxe.test%';
```

### 20.3 — Remove test bookings (if any were created with test accounts)

```sql
delete from bookings where customer_name like 'QA%';
```

### 20.4 — Remove test FAQ

In `/admin/faqs` → delete "Is this a test?" row.

### 20.5 — Remove test specialist

In `/admin/specialists` → delete "QA Specialist".

### 20.6 — Remove test pricing row

In `/admin/pricing` → delete "Luxury Pedicure" from Pedicure.

### 20.7 — Reset Classic Manicure price

In `/admin/pricing` → edit "Classic Manicure" back to `₦8,000`.

---

## FINAL REPORT

After all tests are complete, produce a report in this exact format:

```
═══════════════════════════════════════════
  LAWLUXE NAILS — API & INTEGRATION REPORT
═══════════════════════════════════════════

Section 1  — Server Health              [ X/4  passed ]
Section 2  — Public API Routes          [ X/9  passed ]
Section 3  — Auth Protection            [ X/12 passed ]
Section 4  — Page Route Protection      [ X/4  passed ]
Section 5  — Customer Registration      [ X/5  passed ]
Section 6  — Customer Login             [ X/5  passed ]
Section 7  — WhatsApp Order Flow        [ X/5  passed ]
Section 8  — Booking Flow               [ X/8  passed ]
Section 9  — Admin Auth + Dashboard     [ X/6  passed ]
Section 10 — Admin CRUD: Products       [ X/6  passed ]
Section 11 — Admin CRUD: Orders/Books   [ X/4  passed ]
Section 12 — Admin CRUD: Schedule       [ X/5  passed ]
Section 13 — Admin CRUD: Gallery        [ X/5  passed ]
Section 14 — Admin CRUD: Others         [ X/4  passed ]
Section 15 — Pricing/Location/FAQs      [ X/5  passed ]
Section 16 — Page Rendering             [ X/20 passed ]
Section 17 — Console Errors             [ X/9  passed ]
Section 18 — Mobile Responsiveness      [ X/5  passed ]
Section 19 — TypeScript + Build         [ X/2  passed ]
Section 20 — Cleanup                    [ X/7  passed ]

───────────────────────────────────────────
TOTAL: X/134 tests passed

FAILURES:
  - [list any remaining issues here]

WARNINGS:
  - [list any non-critical issues here]

STATUS: ✅ READY FOR PHASE 5  /  ❌ NOT READY — fix failures first
═══════════════════════════════════════════
```

**Phase 5 may only begin when the STATUS line reads ✅ READY FOR PHASE 5.**