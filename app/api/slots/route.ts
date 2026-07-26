// app/api/slots/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'
import { parseBody, slotInsertSchema } from '@/lib/validation'

export async function GET() {
  const supabase = createServerSupabaseClient()
  const today    = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('slots')
    .select('*')
    .eq('is_available', true)
    .gte('date', today)
    .order('date',       { ascending: true })
    .order('start_time', { ascending: true })

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(request: Request) {
  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const parsed = await parseBody(request, slotInsertSchema)
  if (parsed.response) return parsed.response
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('slots').insert(parsed.data).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
