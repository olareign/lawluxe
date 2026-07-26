// lib/auth-customer.ts
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { createServerSupabaseClient } from './supabase-server'
import { isLoginRateLimited, recordFailedLogin, clearLoginAttempts } from './rate-limit'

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

        const email      = credentials.email.toLowerCase().trim()
        const identifier = `customer:${email}`

        if (await isLoginRateLimited(identifier)) {
          throw new Error('TOO_MANY_ATTEMPTS')
        }

        const supabase = createServerSupabaseClient()
        const { data: user, error } = await supabase
          .from('customers')
          .select('*')
          .eq('email', email)
          .maybeSingle()

        if (error) {
          console.error('[customer auth] DB error:', error.message)
          return null
        }

        if (!user) {
          await recordFailedLogin(identifier)
          return null
        }

        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) {
          await recordFailedLogin(identifier)
          return null
        }

        // Block unverified customers with a specific error
        if (user.email_verified === false) {
          throw new Error('EMAIL_NOT_VERIFIED')
        }

        await clearLoginAttempts(identifier)

        return {
          id:    user.id,
          email: user.email,
          name:  user.name,
          role:  'customer',
        }
      },
    }),
  ],
  // Customer sessions expire after 14 days (NextAuth default is 30).
  session: { strategy: 'jwt', maxAge: 14 * 24 * 60 * 60 },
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

