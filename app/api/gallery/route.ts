// app/api/gallery/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'
import { parseBody, galleryImageSchema } from '@/lib/validation'

export async function GET() {
  const supabase = createServerSupabaseClient()
  
  // Try with display_order first
  let result = await supabase
    .from('gallery_images')
    .select('*')
    .order('display_order', { ascending: true })

  if (result.error && result.error.message.includes('display_order')) {
    // Fallback to created_at
    result = await supabase
      .from('gallery_images')
      .select('*')
      .order('created_at', { ascending: false })
  }

  if (result.error) return Response.json({ error: result.error.message }, { status: 500 })
  return Response.json(result.data)
}

export async function POST(req: Request) {
  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }
  const parsed = await parseBody(req, galleryImageSchema)
  if (parsed.response) return parsed.response
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('gallery_images').insert(parsed.data).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data, { status: 201 })
}
