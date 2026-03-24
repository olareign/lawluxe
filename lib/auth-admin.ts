// lib/auth-admin.ts
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider       from 'next-auth/providers/credentials'
import bcrypt                    from 'bcryptjs'
import { createServerSupabaseClient } from './supabase-server'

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

        const supabase = createServerSupabaseClient()
        const { data: user } = await supabase
          .from('admin_users')
          .select('*')
          .eq('email', credentials.email.toLowerCase().trim())
          .single()

        if (!user) return null

        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null

        return {
          id:    user.id,
          email: user.email,
          name:  'Admin',
          role:  'admin',
        }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  secret:  process.env.NEXTAUTH_SECRET_ADMIN || process.env.NEXTAUTH_SECRET,
  cookies: {
    sessionToken: {
      name:    'lawluxe-admin-session',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path:     '/admin',        // ← Admin cookie scoped to /admin path only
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
