-- Security hardening migration — run in the Supabase SQL editor.
-- Adds the table backing login rate limiting (lib/rate-limit.ts).
-- The limiter fails open until this is applied, so run it before relying on it.

create table if not exists login_attempts (
  id         uuid primary key default gen_random_uuid(),
  identifier text not null,             -- e.g. 'admin:user@example.com'
  created_at timestamptz default now()
);

create index if not exists idx_login_attempts_identifier_created
  on login_attempts (identifier, created_at);

-- Optional housekeeping: purge attempts older than a day periodically.
-- delete from login_attempts where created_at < now() - interval '1 day';
