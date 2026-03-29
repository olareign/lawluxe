// app/api/account/route.ts
import bcrypt from 'bcryptjs'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { customerAuthOptions } from '@/lib/auth-customer'
import { AUTH_ERRORS, validatePassword } from '@/lib/auth-errors'

async function requireCustomer(): Promise<string | null> {
  const session = await getServerSession(customerAuthOptions)
  if (!session) return null
  return (session.user as unknown as Record<string, unknown>)?.id as string | null
}

export async function GET() {
  const customerId = await requireCustomer()
  if (!customerId) return Response.json({ error: AUTH_ERRORS.UNAUTHORISED }, { status: 401 })

  try {
    const supabase = createServerSupabaseClient()
    const { data: customer, error } = await supabase
      .from('customers')
      .select('id, name, email, email_verified, notification_reminders, created_at')
      .eq('id', customerId)
      .single()

    if (error || !customer) {
      console.error('[account GET] error:', error?.message)
      return Response.json({ error: AUTH_ERRORS.ACCOUNT_NOT_FOUND }, { status: 404 })
    }

    return Response.json({ customer })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[account GET] unexpected error:', message)
    return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  const customerId = await requireCustomer()
  if (!customerId) return Response.json({ error: AUTH_ERRORS.UNAUTHORISED }, { status: 401 })

  try {
    const body = await req.json().catch(() => null)
    if (!body) return Response.json({ error: AUTH_ERRORS.MISSING_FIELDS }, { status: 400 })

    const supabase = createServerSupabaseClient()
    const updates: Record<string, unknown> = {}

    // Name update
    if ('name' in body) {
      const name = body.name?.trim()
      if (!name) return Response.json({ error: 'Name cannot be empty.', field: 'name' }, { status: 400 })
      if (name.length > 100) return Response.json({ error: 'Name is too long.', field: 'name' }, { status: 400 })
      updates.name = name
    }

    // Notification preference
    if (typeof body.notification_reminders === 'boolean') {
      updates.notification_reminders = body.notification_reminders
    }

    // Password change
    if (body.new_password !== undefined) {
      if (!body.current_password) {
        return Response.json({ error: 'Current password is required.', field: 'current_password' }, { status: 400 })
      }

      const passwordError = validatePassword(body.new_password)
      if (passwordError) {
        return Response.json({ error: passwordError, field: 'new_password' }, { status: 400 })
      }

      const { data: customer } = await supabase
        .from('customers')
        .select('password_hash')
        .eq('id', customerId)
        .single()

      if (!customer) return Response.json({ error: AUTH_ERRORS.ACCOUNT_NOT_FOUND }, { status: 404 })

      const ok = await bcrypt.compare(body.current_password, customer.password_hash)
      if (!ok) return Response.json({ error: AUTH_ERRORS.CURRENT_PASSWORD_WRONG, field: 'current_password' }, { status: 400 })

      // Prevent same password
      const isSame = await bcrypt.compare(body.new_password, customer.password_hash)
      if (isSame) return Response.json({ error: 'New password must be different from your current password.', field: 'new_password' }, { status: 400 })

      updates.password_hash = await bcrypt.hash(body.new_password, 12)
    }

    if (Object.keys(updates).length === 0) {
      return Response.json({ error: AUTH_ERRORS.NOTHING_TO_UPDATE }, { status: 400 })
    }

    const { error } = await supabase.from('customers').update(updates).eq('id', customerId)
    if (error) {
      console.error('[account PATCH] update error:', error.message)
      return Response.json({ error: AUTH_ERRORS.UPDATE_FAILED }, { status: 500 })
    }

    return Response.json({ ok: true })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[account PATCH] unexpected error:', message)
    return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
  }
}

export async function DELETE() {
  const customerId = await requireCustomer()
  if (!customerId) return Response.json({ error: AUTH_ERRORS.UNAUTHORISED }, { status: 401 })

  try {
    const supabase = createServerSupabaseClient()
    const { error } = await supabase.from('customers').delete().eq('id', customerId)
    if (error) {
      console.error('[account DELETE] error:', error.message)
      return Response.json({ error: AUTH_ERRORS.DELETE_FAILED }, { status: 500 })
    }
    return Response.json({ ok: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[account DELETE] unexpected error:', message)
    return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
  }
}
