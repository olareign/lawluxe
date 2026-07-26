import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'
import { resolve } from 'path'

// Load .env.local
dotenv.config({ path: resolve(process.cwd(), '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Credentials must come from the environment — never hardcode them in a tracked file.
// Usage: ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='<strong password>' npx tsx scripts/seed-admin.ts
async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD env vars before running this script.')
    process.exit(1)
  }

  if (password.length < 12) {
    console.error('ADMIN_PASSWORD must be at least 12 characters.')
    process.exit(1)
  }

  const passwordHash = await bcrypt.hash(password, 12)

  console.log(`Seeding admin user: ${email}...`)

  const { data, error } = await supabase
    .from('admin_users')
    .upsert({
      email: email.toLowerCase().trim(),
      password_hash: passwordHash,
    }, { onConflict: 'email' })
    .select('id, email')

  if (error) {
    console.error('Error seeding admin:', error)
    process.exit(1)
  }

  console.log('Admin user seeded successfully:', data)
}

seedAdmin()
