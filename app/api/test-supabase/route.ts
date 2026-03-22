// app/api/test-supabase/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function GET() {
  const supabase = createServerSupabaseClient()
  try {
    const { data, error } = await supabase.from('customers').select('count', { count: 'exact', head: true })
    if (error) throw error
    return Response.json({ ok: true, count: data })
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 })
  }
}
