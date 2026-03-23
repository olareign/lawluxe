// scripts/list-tables.ts
import { createServerSupabaseClient } from '../lib/supabase-server'

async function list() {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from('products').select('*').limit(1)
  // This doesn't help with listing all tables.
  // I'll try to use a non-existent table to see the hint.
  const { error: hintError } = await supabase.from('non_existent').select('*')
  console.log('Hint:', hintError?.hint)
}

list()
