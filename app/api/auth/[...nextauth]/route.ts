// app/api/auth/[...nextauth]/route.ts
// Kept for backwards compatibility — routes to customer auth
import NextAuth from 'next-auth'
import { customerAuthOptions } from '@/lib/auth-customer'

const handler = NextAuth(customerAuthOptions)
export { handler as GET, handler as POST }
