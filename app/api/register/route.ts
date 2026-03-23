// app/api/register/route.ts
import bcrypt from 'bcryptjs'
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json()

    if (!name?.trim() || !email?.trim() || !password) {
      return Response.json({ error: 'Name, email, and password are required.' }, { status: 400 })
    }

    if (password.length < 8) {
      return Response.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Check for duplicate email
    const { data: existing } = await supabase
      .from('customers')
      .select('id')
      .eq('email', email.toLowerCase().trim())
      .single()

    if (existing) {
      return Response.json({ error: 'An account with this email already exists.' }, { status: 409 })
    }

    const password_hash = await bcrypt.hash(password, 12)

    const { error } = await supabase.from('customers').insert({
      name:          name.trim(),
      email:         email.toLowerCase().trim(),
      password_hash,
    })

    if (error) {
      console.error('Insert error:', error)
      if (error.code === 'PGRST205' || error.code === '42P01') {
        return Response.json({ error: 'Database table "customers" is missing. Please run the SQL in PRD Section 10.' }, { status: 500 })
      }
      throw error
    }

    return Response.json({ ok: true }, { status: 201 })
  } catch (err) {
    console.error('POST /api/register:', err)
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
