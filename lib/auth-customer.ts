// lib/auth-customer.ts
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider       from 'next-auth/providers/credentials'
import bcrypt                    from 'bcryptjs'
import { createServerSupabaseClient } from './supabase-server'

export const customerAuthOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id:   'customer',
      name: 'Customer',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const supabase = createServerSupabaseClient()
        const { data: user } = await supabase
          .from('customers')
          .select('*')
          .eq('email', credentials.email.toLowerCase().trim())
          .single()

        if (!user) return null

        // Block unverified customers — disabled for now as email system is not fully implemented
        // if (!user.email_verified) return null

        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null

        return {
          id:    user.id,
          email: user.email,
          name:  user.name,
          role:  'customer',
        }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  secret:  process.env.NEXTAUTH_SECRET_CUSTOMER || process.env.NEXTAUTH_SECRET,
  cookies: {
    sessionToken: {
      name:    'lawluxe-customer-session',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path:     '/',
        secure:   process.env.NODE_ENV === 'production',
      },
    },
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id   = user.id
        token.role = (user as { role: 'admin' | 'customer' }).role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id: string }).id   = token.id as string
        ;(session.user as { role: 'admin' | 'customer' }).role = token.role as 'admin' | 'customer'
      }
      return session
    },
  },
}
