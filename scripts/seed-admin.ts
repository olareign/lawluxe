import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'
import { resolve } from 'path'

// Load .env.local
dotenv.config({ path: resolve(process.cwd(), '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function seedAdmin() {
  const email = 'admin@lawluxenails.com'
  const password = 'adminpassword123' // User should change this
  const passwordHash = await bcrypt.hash(password, 10)

  console.log(`Seeding admin user: ${email}...`)

  const { data, error } = await supabase
    .from('admin_users')
    .upsert({
      email,
      password_hash: passwordHash,
    }, { onConflict: 'email' })
    .select()

  if (error) {
    console.error('Error seeding admin:', error)
    return
  }

  console.log('Admin user seeded successfully:', data)
}

seedAdmin()
