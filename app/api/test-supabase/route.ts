// app/api/test-supabase/route.ts
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const table = searchParams.get('table') || 'customers'
  const supabase = createServerSupabaseClient()
  try {
    const res = await supabase.from(table).select('*').limit(1)
    return Response.json({ ok: true, table, error: res.error })
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 })
  }
}
