// scripts/hash-password.ts
import bcrypt from 'bcryptjs'

async function hash() {
  const password = 'P@ssW0rd'
  const saltRounds = 12
  const hash = await bcrypt.hash(password, saltRounds)
  console.log('Password:', password)
  console.log('Hash:', hash)
}

hash()
