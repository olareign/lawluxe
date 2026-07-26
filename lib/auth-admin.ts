// lib/auth-admin.ts
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider       from 'next-auth/providers/credentials'
import bcrypt                    from 'bcryptjs'
import { createServerSupabaseClient } from './supabase-server'
import { isLoginRateLimited, recordFailedLogin, clearLoginAttempts } from './rate-limit'

export const adminAuthOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id:   'admin',
      name: 'Admin',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const email      = credentials.email.toLowerCase().trim()
        const identifier = `admin:${email}`

        if (await isLoginRateLimited(identifier)) {
          throw new Error('TOO_MANY_ATTEMPTS')
        }

        const supabase = createServerSupabaseClient()
        const { data: user } = await supabase
          .from('admin_users')
          .select('*')
          .eq('email', email)
          .single()

        if (!user) {
          await recordFailedLogin(identifier)
          return null
        }

        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) {
          await recordFailedLogin(identifier)
          return null
        }

        await clearLoginAttempts(identifier)

        return {
          id:    user.id,
          email: user.email,
          name:  'Admin',
          role:  'admin',
        }
      },
    }),
  ],
  // Admin sessions expire after 8 hours (NextAuth default is 30 days).
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  secret:  process.env.NEXTAUTH_SECRET_ADMIN || process.env.NEXTAUTH_SECRET,
  cookies: {
    sessionToken: {
      name:    'lawluxe-admin-session',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path:     '/',
        secure:   process.env.NODE_ENV === 'production',
      },
    },
  },
  pages: {
    signIn: '/admin/login',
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
