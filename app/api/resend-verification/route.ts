// app/api/resend-verification/route.ts
import crypto                         from 'crypto'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { sendVerificationEmail }       from '@/lib/email'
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
      .select('id, name, email, email_verified')
      .eq('email', cleanEmail)
      .maybeSingle()

    // Always return 200 for emails that don't exist or are already verified
    // to prevent user enumeration
    if (!customer || customer.email_verified) {
      return Response.json({ ok: true })
    }

    // Rate limit check
    const { data: recent } = await supabase
      .from('email_verification_tokens')
      .select('created_at')
      .eq('customer_id', customer.id)
      .is('used_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (recent) {
      const elapsed   = Date.now() - new Date(recent.created_at).getTime()
      const remaining = Math.ceil((60_000 - elapsed) / 1000)

      if (elapsed < 60_000) {
        return Response.json({
          error:     `Please wait ${remaining} second${remaining !== 1 ? 's' : ''} before requesting another email.`,
          retryAfter: remaining,
        }, { status: 429 })
      }
    }

    const token     = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

    await supabase.from('email_verification_tokens').insert({
      customer_id: customer.id,
      token,
      expires_at:  expiresAt,
    })

    await sendVerificationEmail(customer.email, customer.name, token).catch((err: Error) => {
      console.error('[resend-verification] email error:', err?.message)
    })

    return Response.json({ ok: true })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[resend-verification] unexpected error:', message)
    return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
  }
}
