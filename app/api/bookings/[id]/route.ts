// app/api/bookings/[id]/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }           from 'next-auth'
import { adminAuthOptions }           from '@/lib/auth-admin'
import { z }                          from 'zod'

interface Props { params: Promise<{ id: string }> }

async function requireAdmin() {
  const session = await getServerSession(adminAuthOptions)
  return session && session.user.role === 'admin'
}

const patchSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
  notes:  z.string().optional(),
})

export async function PATCH(req: Request, { params }: Props) {
  if (!(await requireAdmin())) return Response.json({ error: 'Unauthorised' }, { status: 401 })

  const { id } = await params

  const body = await req.json().catch(() => null)
  if (!body) return Response.json({ error: 'Invalid request body.' }, { status: 400 })

  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Invalid fields.'
    return Response.json({ error: message }, { status: 400 })
  }

  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from('bookings')
    .update(parsed.data)
    .eq('id', id)
    .select()
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json(data)
}
