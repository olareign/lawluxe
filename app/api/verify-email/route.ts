// app/api/verify-email/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { sendEmail }                  from '@/lib/email'
import { emailType }                  from '@/types'

export async function GET(req: Request) {
  try {
    const url   = new URL(req.url)
    const token = url.searchParams.get('token')?.trim()

    if (!token) {
      return Response.redirect(new URL('/verify-email?error=missing', req.url))
    }

    const supabase = createServerSupabaseClient()

    // Fetch token record — select only columns that actually exist in the schema
    const { data: record, error: fetchError } = await supabase
      .from('email_verification_tokens')
      .select('id, customer_id, expires_at')
      .eq('token', token)
      .maybeSingle()

    if (fetchError) {
      console.error('[verify-email] fetch error:', fetchError.message)
      return Response.redirect(new URL('/verify-email?error=server', req.url))
    }

    if (!record) {
      // Token not found — either invalid or already used (deleted on first use)
      return Response.redirect(new URL('/verify-email?error=invalid', req.url))
    }

    if (new Date(record.expires_at) < new Date()) {
      // Expired — delete it to keep the table clean
      await supabase.from('email_verification_tokens').delete().eq('id', record.id)
      return Response.redirect(new URL('/verify-email?error=expired', req.url))
    }

    // Atomically delete the token — if delete returns nothing, another request got there first
    const { data: deleted } = await supabase
      .from('email_verification_tokens')
      .delete()
      .eq('id', record.id)
      .select('id')
      .maybeSingle()

    if (!deleted) {
      // Another concurrent request already consumed this token
      return Response.redirect(new URL('/verify-email?error=used', req.url))
    }

    // Mark customer as verified
    const { error: customerUpdateError } = await supabase
      .from('customers')
      .update({ email_verified: true })
      .eq('id', record.customer_id)

    if (customerUpdateError) {
      console.error('[verify-email] customer update error:', customerUpdateError.message)
      return Response.redirect(new URL('/verify-email?error=server', req.url))
    }

    // Send welcome email — fire-and-forget
    supabase
      .from('customers')
      .select('name, email')
      .eq('id', record.customer_id)
      .single()
      .then(({ data: customer }) => {
        if (customer) {
          sendEmail({
            to:        customer.email,
            subject:   'Welcome to Lawluxe Nails!',
            emailType: emailType.WELCOME,
            data:      { firstName: customer.name },
          }).catch((err: Error) => {
            console.error('[verify-email] welcome email error:', err?.message)
          })
        }
      })

    return Response.redirect(new URL('/login?verified=1', req.url))

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[verify-email] unexpected error:', message)
    return Response.redirect(new URL('/verify-email?error=server', req.url))
  }
}
