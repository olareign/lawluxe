// app/api/gallery/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'
import { parseBody, galleryImageSchema } from '@/lib/validation'
import cloudinary from '@/lib/cloudinary'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(adminAuthOptions)
  return !!(session && session.user.role === 'admin')
}

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const parsed = await parseBody(req, galleryImageSchema.partial())
  if (parsed.response) return parsed.response
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('gallery_images').update(parsed.data).eq('id', id).select().single()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}

export async function DELETE(_: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })
  const { id } = await params
  const supabase = createServerSupabaseClient()
  const { data: img } = await supabase.from('gallery_images').select('cloudinary_public_id').eq('id', id).single()
  if (img?.cloudinary_public_id) {
    await cloudinary.uploader.destroy(img.cloudinary_public_id)
  }
  const { error } = await supabase.from('gallery_images').delete().eq('id', id)
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}
