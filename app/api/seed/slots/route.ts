// app/api/seed/slots/route.ts — development only
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServerSession }           from 'next-auth'
import { adminAuthOptions }           from '@/lib/auth-admin'

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return Response.json({ error: 'Not found' }, { status: 404 })
  }

  const session = await getServerSession(adminAuthOptions)
  if (!session || session.user.role !== 'admin') {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const supabase = createServerSupabaseClient()

  try {
    // Note: Supabase JS client doesn't support running arbitrary SQL like this directly.
    // We would normally use the SQL editor in the dashboard.
    // However, we can simulate this by inserting rows manually using the client.
    
    const slotsToInsert: { date: string, start_time: string, end_time: string, is_available: boolean }[] = []
    const today = new Date()
    
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      
      // Skip Sundays (0)
      if (date.getDay() === 0) continue
      
      const dateStr = date.toISOString().split('T')[0]
      
      // Morning slots
      ;[9, 10, 11].forEach(h => {
        slotsToInsert.push({
          date: dateStr,
          start_time: `${String(h).padStart(2, '0')}:00:00`,
          end_time: `${String(h + 1).padStart(2, '0')}:00:00`,
          is_available: true
        })
      })
      
      // Afternoon slots
      ;[13, 14, 15, 16].forEach(h => {
        slotsToInsert.push({
          date: dateStr,
          start_time: `${String(h).padStart(2, '0')}:00:00`,
          end_time: `${String(h + 1).padStart(2, '0')}:00:00`,
          is_available: true
        })
      })
    }

    const { error } = await supabase.from('slots').insert(slotsToInsert)
    
    if (error) {
      console.error('Supabase error:', error)
      throw error
    }

    return Response.json({ ok: true, message: `Inserted ${slotsToInsert.length} slots` })
  } catch (err) {
    console.error('Seed error:', err)
    return Response.json({ error: (err as Error).message || 'Unknown error' }, { status: 500 })
  }
}
