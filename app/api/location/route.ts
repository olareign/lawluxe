// app/api/location/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'
import { parseBody, locationSchema } from '@/lib/validation'

export async function GET() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('location_settings').select('*').single()
  
  if (error) {
    if (error.code === 'PGRST205' || error.code === '42P01' || error.code === 'PGRST116') return Response.json({})
    return Response.json({ error: error.message }, { status: 500 })
  }
  return Response.json(data)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const parsed = await parseBody(req, locationSchema)
  if (parsed.response) return parsed.response
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('location_settings')
    .update(parsed.data)
    .neq('id', '00000000-0000-0000-0000-000000000000') // update the only row
    .select()
    .single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}
