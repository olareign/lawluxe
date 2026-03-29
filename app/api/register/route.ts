// app/api/register/route.ts
import bcrypt                         from 'bcryptjs'
import crypto                         from 'crypto'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { sendEmail }       from '@/lib/email'
import { AUTH_ERRORS, validateEmail, validatePassword } from '@/lib/auth-errors'
import { generateEmailTemplate } from '@/lib/email-template'
import { emailType } from '@/types'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    if (!body) return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 400 })

    const { name, email, password } = body

    // Server-side validation
    if (!name?.trim()) {
      return Response.json({ error: AUTH_ERRORS.MISSING_FIELDS, field: 'name' }, { status: 400 })
    }

    const emailError = validateEmail(email)
    if (emailError) {
      return Response.json({ error: emailError, field: 'email' }, { status: 400 })
    }

    const passwordError = validatePassword(password)
    if (passwordError) {
      return Response.json({ error: passwordError, field: 'password' }, { status: 400 })
    }

    const cleanEmail = email.toLowerCase().trim()
    const cleanName  = name.trim()

    const supabase = createServerSupabaseClient()

    // Check duplicate — use maybeSingle() instead of single() to avoid throwing on no result
    const { data: existing } = await supabase
      .from('customers')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle()

    if (existing) {
      return Response.json({ error: AUTH_ERRORS.EMAIL_ALREADY_EXISTS, field: 'email' }, { status: 409 })
    }

    const password_hash = await bcrypt.hash(password, 12)

    const { data: customer, error: insertError } = await supabase
      .from('customers')
      .insert({ name: cleanName, email: cleanEmail, password_hash, email_verified: false })
      .select('id')
      .single()

    if (insertError || !customer) {
      console.error('[register] insert error:', insertError?.message)
      return Response.json({ error: AUTH_ERRORS.REGISTRATION_FAILED }, { status: 500 })
    }

    // Generate verification token
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

    const { error: tokenError } = await supabase
      .from('email_verification_tokens')
      .insert({ customer_id: customer.id, token, expires_at: expiresAt })

    if (tokenError) {
      console.error('[register] token insert error:', tokenError.message)
      // Registration succeeded but token failed — customer can use resend-verification
    } else {
      // Send email — don't let email failure block registration
      console.log("TOKEN SENT:", token)
      await sendEmail({
        to: cleanEmail,
        subject: 'Verify your email',
        emailType: emailType.VERIFY_EMAIL,
        data: {
          firstName: cleanName,
          token,
        },
      })  
    }

    return Response.json({
      ok:      true,
      message: 'Account created. Please check your email to verify your address.',
    }, { status: 201 })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[register] unexpected error:', message)
    return Response.json({ error: AUTH_ERRORS.SERVER_ERROR }, { status: 500 })
  }
}
