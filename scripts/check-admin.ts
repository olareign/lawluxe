// scripts/check-admin.ts
import { createServerSupabaseClient } from '../lib/supabase-server'
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

async function check() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('admin_users').select('email, password_hash')
  if (error) {
    console.error('Error:', error.message)
    return
  }
  console.log('Admin Users:', data)
}

check()
