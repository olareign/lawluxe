// app/api/verify-email/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function GET(req: Request) {
  try {
    const url   = new URL(req.url)
    const token = url.searchParams.get('token')?.trim()

    if (!token) {
      return Response.redirect(new URL('/verify-email?error=missing', req.url))
    }

    const supabase = createServerSupabaseClient()

    const { data: record, error: fetchError } = await supabase
      .from('email_verification_tokens')
      .select('id, customer_id, expires_at, used_at')
      .eq('token', token)
      .maybeSingle()

    if (fetchError) {
      console.error('[verify-email] fetch error:', fetchError.message)
      return Response.redirect(new URL('/verify-email?error=server', req.url))
    }

    if (!record) {
      return Response.redirect(new URL('/verify-email?error=invalid', req.url))
    }

    if (record.used_at) {
      return Response.redirect(new URL('/verify-email?error=used', req.url))
    }

    if (new Date(record.expires_at) < new Date()) {
      return Response.redirect(new URL('/verify-email?error=expired', req.url))
    }

    // Mark token used + verify customer
    const [tokenUpdate, customerUpdate] = await Promise.all([
      supabase
        .from('email_verification_tokens')
        .update({ used_at: new Date().toISOString() })
        .eq('id', record.id),
      supabase
        .from('customers')
        .update({ email_verified: true, email_verified_at: new Date().toISOString() })
        .eq('id', record.customer_id),
    ])

    if (tokenUpdate.error || customerUpdate.error) {
      console.error('[verify-email] update error:', tokenUpdate.error?.message, customerUpdate.error?.message)
      return Response.redirect(new URL('/verify-email?error=server', req.url))
    }

    return Response.redirect(new URL('/login?verified=1', req.url))

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'unknown'
    console.error('[verify-email] unexpected error:', message)
    return Response.redirect(new URL('/verify-email?error=server', req.url))
  }
}
