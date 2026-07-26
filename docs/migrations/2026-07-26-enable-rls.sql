-- ============================================================================
-- Enable Row Level Security across all tables.
--
-- REVIEW BEFORE RUNNING. This has not been applied — run it in a Supabase
-- branch/staging project first and exercise the app before touching production.
--
-- Context
-- -------
-- The anon key (NEXT_PUBLIC_SUPABASE_ANON_KEY) ships to every browser. With RLS
-- disabled, that key can read AND WRITE every table it can name. Authorization
-- currently lives only in the API route handlers, which is bypassed entirely by
-- anyone calling PostgREST directly with the public key.
--
-- All server-side writes go through createServerSupabaseClient() (service role),
-- which BYPASSES RLS by design. So enabling RLS does not affect the API routes —
-- it only removes the browser's ability to write directly.
--
-- After the checkout fix (orders are now created via POST /api/orders), no
-- client component uses the anon client for writes. The anon client is used only
-- for public catalog reads in lib/supabase.ts:
--   products, customisation_options, gallery_images, specialists, testimonials,
--   services, service_prices, faqs, location_settings
-- Those get public SELECT policies below; everything else gets no anon policy
-- at all, which denies anon access outright.
-- ============================================================================

-- ─── 1. Public catalog: readable by anyone, writable only by service role ───

alter table products              enable row level security;
alter table customisation_options enable row level security;
alter table gallery_images        enable row level security;
alter table specialists           enable row level security;
alter table testimonials          enable row level security;
alter table services              enable row level security;
alter table service_prices        enable row level security;
alter table faqs                  enable row level security;
alter table location_settings     enable row level security;

-- Mirror the filters the app already applies, so the policy can't leak rows the
-- UI intends to hide (e.g. unavailable products, hidden testimonials).
create policy "public read available products"
  on products for select to anon, authenticated
  using (is_available = true);

create policy "public read customisation options"
  on customisation_options for select to anon, authenticated
  using (true);

create policy "public read gallery"
  on gallery_images for select to anon, authenticated
  using (true);

create policy "public read specialists"
  on specialists for select to anon, authenticated
  using (true);

create policy "public read visible testimonials"
  on testimonials for select to anon, authenticated
  using (is_visible = true);

create policy "public read visible services"
  on services for select to anon, authenticated
  using (is_visible = true);

create policy "public read visible prices"
  on service_prices for select to anon, authenticated
  using (is_visible = true);

create policy "public read visible faqs"
  on faqs for select to anon, authenticated
  using (is_visible = true);

create policy "public read location"
  on location_settings for select to anon, authenticated
  using (true);

-- ─── 2. Slots: read-only to the public (the booking page lists availability) ─
-- Writes (marking a slot unavailable) happen server-side via service role.

alter table slots enable row level security;

create policy "public read available slots"
  on slots for select to anon, authenticated
  using (is_available = true);

-- ─── 3. Sensitive tables: NO anon/authenticated policy at all ───────────────
-- Enabling RLS with zero policies denies all access except the service role.
-- Every read/write for these already goes through an API route.

alter table orders                      enable row level security;
alter table bookings                    enable row level security;
alter table customers                   enable row level security;
alter table admin_users                 enable row level security;
alter table password_reset_tokens       enable row level security;
alter table email_verification_tokens   enable row level security;
alter table admin_password_reset_tokens enable row level security;
alter table login_attempts              enable row level security;

-- ─── 4. Verification ───────────────────────────────────────────────────────
-- Every table below should report rowsecurity = true.
--
--   select tablename, rowsecurity
--   from pg_tables
--   where schemaname = 'public'
--   order by tablename;
--
-- Then, with the ANON key only, confirm:
--   - selecting from products/testimonials/etc. still works
--   - selecting from orders/customers/admin_users returns zero rows
--   - inserting into orders is rejected
-- ============================================================================
