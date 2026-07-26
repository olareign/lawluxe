'use client'

import { useState, Suspense, useEffect } from 'react'
import { signIn, useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail } from 'lucide-react'
import AuthAlert from '@/components/ui/AuthAlert'
import PasswordInput from '@/components/ui/PasswordInput'

function AdminLoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const router = useRouter()
  const { status } = useSession()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/admin'

  // If already logged in as admin, go to dashboard
  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/admin')
    }
  }, [status, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await signIn('admin', {
        email: email.toLowerCase(),
        password,
        redirect: false,
      })

      if (res?.error === 'TOO_MANY_ATTEMPTS') {
        setError('Too many failed sign-in attempts. Please wait 15 minutes and try again.')
      } else if (res?.error) {
        setError('Invalid admin credentials')
      } else {
        router.push(callbackUrl)
      }
    } catch {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col items-center justify-center p-4">
      {/* Back to site */}
      <Link
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-brand-navy/60 hover:text-brand-navy transition-colors font-body text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to site
      </Link>

      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 md:p-10 border border-brand-gold/10">
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl font-semibold text-brand-navy mb-3 tracking-tight">
            Admin Portal
          </h1>
          <p className="font-body text-sm text-gray-500 max-w-[240px] mx-auto">
            Please sign in to access your Lawluxe Nails management dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <AuthAlert type="error" message={error} />}

          <div className="space-y-4">
            <div>
              <label className="block font-body text-xs font-semibold text-brand-navy/60 uppercase tracking-wider mb-2 ml-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-brand-gold transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError('') }}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-gray-50 border border-transparent font-body text-sm text-brand-navy focus:bg-white focus:border-brand-gold focus:ring-4 focus:ring-brand-gold/5 outline-none transition-all placeholder:text-gray-400"
                  placeholder="admin@lawluxenails.com"
                />
              </div>
            </div>

            <div>
              <label className="block font-body text-xs font-semibold text-brand-navy/60 uppercase tracking-wider mb-2 ml-1">
                Password
              </label>
              <PasswordInput
                required
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
                placeholder="••••••••"
                className="pl-4 py-3.5 rounded-xl bg-gray-50 border border-transparent font-body text-sm text-brand-navy focus:bg-white focus:border-brand-gold focus:ring-4 focus:ring-brand-gold/5 outline-none transition-all placeholder:text-gray-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-brand-navy text-brand-cream rounded-xl font-body font-semibold tracking-wide hover:bg-brand-navy-light transition-all disabled:opacity-50 active:scale-[0.98] shadow-lg shadow-brand-navy/10 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-brand-cream/30 border-t-brand-cream rounded-full animate-spin" />
                Authenticating...
              </>
            ) : (
              'Sign In to Dashboard'
            )}
          </button>
        </form>

        <div className="mt-8 text-center space-y-4">
          <Link
            href="/admin/forgot-password"
            className="font-body text-xs text-brand-navy/50 hover:text-brand-gold transition-colors"
          >
            Forgot password?
          </Link>
          <p className="font-body text-[10px] text-gray-400 uppercase tracking-[0.2em]">
            © 2026 Lawluxe Nails • Secure Access
          </p>
        </div>
      </div>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-brand-cream flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-navy/10 border-t-brand-navy rounded-full animate-spin" />
      </div>
    }>
      <AdminLoginForm />
    </Suspense>
  )
}
