// app/api/reset-password/route.ts
import bcrypt                         from 'bcryptjs'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { AUTH_ERRORS, validatePassword } from '@/lib/auth-errors'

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
      .from('password_reset_tokens')
      .select('id, customer_id, expires_at, used_at')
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

    // Check: don't allow resetting to the same password
    const { data: customer } = await supabase
      .from('customers')
      .select('password_hash')
      .eq('id', record.customer_id)
      .single()

    if (customer) {
      const isSamePassword = await bcrypt.compare(body.password, customer.password_hash)
      if (isSamePassword) {
        return Response.json({
          error: AUTH_ERRORS.RESET_SAME_PASSWORD,
          field: 'password',
        }, { status: 400 })
      }
    }

    const password_hash = await bcrypt.hash(body.password, 12)

    // Atomic claim: only succeeds if used_at is still NULL (prevents race conditions)
    const { data: claimed } = await supabase
      .from('password_reset_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('id', record.id)
      .is('used_at', null)
      .select('id')
      .maybeSingle()

    if (!claimed) {
      // Another request claimed this token between our read and update
      return Response.json({ error: AUTH_ERRORS.RESET_TOKEN_USED, code: 'USED' }, { status: 400 })
    }

    const { error: pwUpdateError } = await supabase
      .from('customers')
      .update({ password_hash })
      .eq('id', record.customer_id)

    if (pwUpdateError) {
      console.error('[reset-password] update error:', pwUpdateError.message)
      return Response.json({ error: AUTH_ERRORS.RESET_FAILED }, { status: 500 })
    }

    return Response.json({ ok: true })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[reset-password] unexpected error:', message)
    return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
  }
}
