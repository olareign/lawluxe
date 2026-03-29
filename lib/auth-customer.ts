// lib/auth-customer.ts
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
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
        const { data: user, error } = await supabase
          .from('customers')
          .select('*')
          .eq('email', credentials.email.toLowerCase().trim())
          .maybeSingle()

        if (error) {
          console.error('[customer auth] DB error:', error.message)
          return null
        }

        if (!user) return null

        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null

        // Block unverified customers with a specific error
        if (user.email_verified === false) {
          throw new Error('EMAIL_NOT_VERIFIED')
        }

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

