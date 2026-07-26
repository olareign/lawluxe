// scripts/hash-password.ts
// Usage: npx tsx scripts/hash-password.ts '<password>'
import bcrypt from 'bcryptjs'

async function hash() {
  const password = process.argv[2]
  if (!password) {
    console.error("Usage: npx tsx scripts/hash-password.ts '<password>'")
    process.exit(1)
  }
  const saltRounds = 12
  const hash = await bcrypt.hash(password, saltRounds)
  console.log('Hash:', hash)
}

hash()
