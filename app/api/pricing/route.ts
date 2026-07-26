// app/api/pricing/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'
import { parseBody, servicePriceSchema } from '@/lib/validation'

export async function GET() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('service_prices').select('*').order('display_order', { ascending: true })
  
  if (error) {
    if (error.code === 'PGRST205' || error.code === '42P01') return Response.json([])
    return Response.json({ error: error.message }, { status: 500 })
  }
  return Response.json(data)
}

export async function POST(req: Request) {
  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const parsed = await parseBody(req, servicePriceSchema)
  if (parsed.response) return parsed.response
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('service_prices').insert(parsed.data).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
