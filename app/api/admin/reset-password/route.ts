import bcrypt                              from 'bcryptjs'
import { createServerSupabaseClient }      from '@/lib/supabase-server'
import { AUTH_ERRORS, validatePassword }   from '@/lib/auth-errors'

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    if (!body?.token || !body?.password) {
      return Response.json({ error: AUTH_ERRORS.MISSING_FIELDS }, { status: 400 })
    }

    const passwordError = validatePassword(body.password)
    if (passwordError) {
      return Response.json({ error: passwordError, field: 'password' }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    const { data: record } = await supabase
      .from('admin_password_reset_tokens')
      .select('id, admin_id, expires_at, used_at')
      .eq('token', body.token)
      .maybeSingle()

    if (!record) {
      return Response.json({ error: AUTH_ERRORS.RESET_TOKEN_INVALID, code: 'INVALID' }, { status: 400 })
    }

    if (record.used_at) {
      return Response.json({ error: AUTH_ERRORS.RESET_TOKEN_USED, code: 'USED' }, { status: 400 })
    }

    if (new Date(record.expires_at) < new Date()) {
      return Response.json({ error: AUTH_ERRORS.RESET_TOKEN_INVALID, code: 'EXPIRED' }, { status: 400 })
    }

    const { data: admin } = await supabase
      .from('admin_users')
      .select('password_hash')
      .eq('id', record.admin_id)
      .single()

    if (admin) {
      const isSamePassword = await bcrypt.compare(body.password, admin.password_hash)
      if (isSamePassword) {
        return Response.json({ error: AUTH_ERRORS.RESET_SAME_PASSWORD, field: 'password' }, { status: 400 })
      }
    }

    const password_hash = await bcrypt.hash(body.password, 12)

    // Atomic claim to prevent race conditions
    const { data: claimed } = await supabase
      .from('admin_password_reset_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('id', record.id)
      .is('used_at', null)
      .select('id')
      .maybeSingle()

    if (!claimed) {
      return Response.json({ error: AUTH_ERRORS.RESET_TOKEN_USED, code: 'USED' }, { status: 400 })
    }

    const { error: pwUpdateError } = await supabase
      .from('admin_users')
      .update({ password_hash })
      .eq('id', record.admin_id)

    if (pwUpdateError) {
      console.error('[admin/reset-password] update error:', pwUpdateError.message)
      return Response.json({ error: AUTH_ERRORS.RESET_FAILED }, { status: 500 })
    }

    return Response.json({ ok: true })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[admin/reset-password] unexpected error:', message)
    return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
  }
}
