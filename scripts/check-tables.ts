import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import { resolve } from 'path'

// Load .env.local
dotenv.config({ path: resolve(process.cwd(), '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkTables() {
  const tables = [
    'customers',
    'products',
    'customisation_options',
    'orders',
    'slots',
    'bookings',
    'gallery_images',
    'specialists',
    'testimonials',
    'admin_users'
  ]

  for (const table of tables) {
    const { error } = await supabase.from(table).select('*').limit(1)
    if (error) {
      console.error(`Table "${table}" might be missing:`, error.message)
    } else {
      console.log(`Table "${table}" is OK`)
    }
  }
}

checkTables()
