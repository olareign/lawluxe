// app/api/products/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'
import { parseBody, productSchema } from '@/lib/validation'

// Explicit column list — never expose cost_price to the public
const PUBLIC_PRODUCT_FIELDS = 'id,name,slug,description,category,base_price,images,is_available,is_featured,created_at'

export async function GET() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('products')
    .select(PUBLIC_PRODUCT_FIELDS)
    .order('created_at', { ascending: false })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function POST(req: Request) {
  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const parsed = await parseBody(req, productSchema)
  if (parsed.response) return parsed.response
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('products').insert(parsed.data).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
