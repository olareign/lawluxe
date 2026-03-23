import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { createServerSupabaseClient } from './supabase-server'

export const authOptions: NextAuthOptions = {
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
          .eq('email', credentials.email.toLowerCase())
          .single()
        if (!user) return null
        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null
        return { id: user.id, email: user.email, name: user.name, role: 'customer' }
      },
    }),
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
          .eq('email', credentials.email.toLowerCase())
          .single()
        
        if (!user) return null
        const ok = await bcrypt.compare(credentials.password, user.password_hash)
        if (!ok) return null
        return { id: user.id, email: user.email, name: 'Admin', role: 'admin' }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages:   { signIn: '/login' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id   = user.id
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id   = token.id
        session.user.role = token.role
      }
      return session
    },
  },
}
