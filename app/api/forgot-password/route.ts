// app/api/forgot-password/route.ts
import crypto                         from 'crypto'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { sendPasswordResetEmail }      from '@/lib/email'
import { AUTH_ERRORS, validateEmail }  from '@/lib/auth-errors'

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    if (!body?.email) return Response.json({ error: AUTH_ERRORS.MISSING_FIELDS }, { status: 400 })

    const emailError = validateEmail(body.email)
    if (emailError) return Response.json({ error: emailError }, { status: 400 })

    const cleanEmail = body.email.toLowerCase().trim()
    const supabase   = createServerSupabaseClient()

    const { data: customer } = await supabase
      .from('customers')
      .select('id, name, email')
      .eq('email', cleanEmail)
      .maybeSingle()

    // Always return 200 — never reveal whether email exists
    if (!customer) return Response.json({ ok: true })

    // Rate limit: one request per 5 minutes
    const { data: recentReset } = await supabase
      .from('password_reset_tokens')
      .select('created_at')
      .eq('customer_id', customer.id)
      .is('used_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (recentReset) {
      const elapsed = Date.now() - new Date(recentReset.created_at).getTime()
      if (elapsed < 5 * 60 * 1000) {
        // Still return 200 to avoid revealing rate limit to attackers
        return Response.json({ ok: true })
      }
    }

    const token     = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString()

    const { error: insertError } = await supabase.from('password_reset_tokens').insert({
      customer_id: customer.id,
      token,
      expires_at:  expiresAt,
    })

    if (insertError) {
      console.error('[forgot-password] token insert error:', insertError.message)
      return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
    }

    await sendPasswordResetEmail(customer.email, customer.name, token).catch((err: Error) => {
      console.error('[forgot-password] email error:', err?.message)
    })

    return Response.json({ ok: true })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[forgot-password] unexpected error:', message)
    return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
  }
}
