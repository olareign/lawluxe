// scripts/list-tables.ts
import { createServerSupabaseClient } from '../lib/supabase-server'

async function list() {
  const supabase = createServerSupabaseClient()
  // Querying a non-existent table surfaces a hint listing available tables.
  const { error: hintError } = await supabase.from('non_existent').select('*')
  console.log('Hint:', hintError?.hint)
}

list()
