// app/api/pricing/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'
import { parseBody, servicePriceSchema } from '@/lib/validation'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(adminAuthOptions)
  return !!(session && session.user.role === 'admin')
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const parsed = await parseBody(req, servicePriceSchema.partial())
  if (parsed.response) return parsed.response
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('service_prices').update(parsed.data).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function DELETE(_: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from('service_prices').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}
