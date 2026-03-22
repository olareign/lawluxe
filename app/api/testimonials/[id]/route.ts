// app/api/testimonials/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') return false
  return true
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const body = await req.json()
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('testimonials').update(body).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function DELETE(_: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from('testimonials').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}
