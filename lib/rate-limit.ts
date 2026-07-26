// lib/rate-limit.ts
// DB-backed sliding-window rate limiter for login attempts.
// Requires the `login_attempts` table (see docs/migrations/2026-07-26-security.sql).
// Fails OPEN if the table is missing or the DB errors, so a missed migration
// degrades to "no rate limiting" rather than locking everyone out.
import { createServerSupabaseClient } from './supabase-server'

const WINDOW_MINUTES = 15
const MAX_ATTEMPTS   = 5

/**
 * Returns true if this identifier has exceeded the failed-attempt limit.
 * identifier example: `admin:user@example.com` or `customer:user@example.com`
 */
export async function isLoginRateLimited(identifier: string): Promise<boolean> {
  try {
    const supabase = createServerSupabaseClient()
    const windowStart = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000).toISOString()

    const { count, error } = await supabase
      .from('login_attempts')
      .select('id', { count: 'exact', head: true })
      .eq('identifier', identifier)
      .gte('created_at', windowStart)

    if (error) {
      console.error('[rate-limit] check failed (failing open):', error.message)
      return false
    }
    return (count ?? 0) >= MAX_ATTEMPTS
  } catch (err) {
    console.error('[rate-limit] unexpected error (failing open):', err)
    return false
  }
}

/** Record a failed login attempt. */
export async function recordFailedLogin(identifier: string): Promise<void> {
  try {
    const supabase = createServerSupabaseClient()
    const { error } = await supabase.from('login_attempts').insert({ identifier })
    if (error) console.error('[rate-limit] record failed:', error.message)
  } catch (err) {
    console.error('[rate-limit] unexpected error recording attempt:', err)
  }
}

/** Clear attempts after a successful login so legitimate users aren't penalised. */
export async function clearLoginAttempts(identifier: string): Promise<void> {
  try {
    const supabase = createServerSupabaseClient()
    const { error } = await supabase.from('login_attempts').delete().eq('identifier', identifier)
    if (error) console.error('[rate-limit] clear failed:', error.message)
  } catch (err) {
    console.error('[rate-limit] unexpected error clearing attempts:', err)
  }
}
