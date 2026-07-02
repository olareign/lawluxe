import crypto                              from 'crypto'
import { createServerSupabaseClient }      from '@/lib/supabase-server'
import { sendAdminPasswordResetEmail }     from '@/lib/email'
import { AUTH_ERRORS, validateEmail }      from '@/lib/auth-errors'

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    if (!body?.email) return Response.json({ error: AUTH_ERRORS.MISSING_FIELDS }, { status: 400 })

    const emailError = validateEmail(body.email)
    if (emailError) return Response.json({ error: emailError }, { status: 400 })

    const cleanEmail = body.email.toLowerCase().trim()
    const supabase   = createServerSupabaseClient()

    const { data: admin } = await supabase
      .from('admin_users')
      .select('id, email')
      .eq('email', cleanEmail)
      .maybeSingle()

    // Always return 200 — never reveal whether email exists
    if (!admin) return Response.json({ ok: true })

    // Rate limit: one request per 5 minutes
    const { data: recentReset } = await supabase
      .from('admin_password_reset_tokens')
      .select('created_at')
      .eq('admin_id', admin.id)
      .is('used_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (recentReset) {
      const elapsed = Date.now() - new Date(recentReset.created_at).getTime()
      if (elapsed < 5 * 60 * 1000) {
        return Response.json({ ok: true })
      }
    }

    const token     = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString()

    const { error: insertError } = await supabase.from('admin_password_reset_tokens').insert({
      admin_id:   admin.id,
      token,
      expires_at: expiresAt,
    })

    if (insertError) {
      console.error('[admin/forgot-password] token insert error:', insertError.message)
      return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
    }

    await sendAdminPasswordResetEmail(admin.email, token).catch((err: Error) => {
      console.error('[admin/forgot-password] email error:', err?.message)
    })

    return Response.json({ ok: true })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[admin/forgot-password] unexpected error:', message)
    return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
  }
}
