// scripts/check-schema.ts
import { createServerSupabaseClient } from '../lib/supabase-server'
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

async function check() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('admin_users').select('*').limit(1)
  if (error) {
    console.error('Error:', error.message)
    return
  }
  console.log('Columns:', Object.keys(data[0] || {}))
}

check()
