'use client'

import { useState }   from 'react'
import Link            from 'next/link'
import { Mail }        from 'lucide-react'
import AuthAlert       from '@/components/ui/AuthAlert'
import { AUTH_ERRORS } from '@/lib/auth-errors'

export default function AdminForgotPasswordPage() {
  const [email,   setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [sent,    setSent]    = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/forgot-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: email.trim().toLowerCase() }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? AUTH_ERRORS.SERVER_ERROR)
        return
      }
      setSent(true)
    } catch {
      setError(AUTH_ERRORS.SERVER_ERROR)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 md:p-10 border border-brand-gold/10">
        {sent ? (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto mb-5">
              <Mail className="w-8 h-8 text-brand-gold" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-brand-navy mb-3">Check your inbox</h1>
            <p className="font-body text-sm text-gray-500 mb-6">
              If an admin account exists for <strong className="text-brand-navy">{email}</strong>, a password
              reset link has been sent. It expires in 1 hour.
            </p>
            <Link
              href="/admin/login"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-brand-navy text-brand-cream font-body text-sm font-semibold transition-all hover:bg-brand-navy-light"
            >
              Back to Admin Login
            </Link>
          </div>
        ) : (
          <>
            <div className="text-center mb-8">
              <h1 className="font-display text-2xl font-semibold text-brand-navy mb-2">Reset Admin Password</h1>
              <p className="font-body text-sm text-gray-400">
                Enter your admin email to receive a reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && <AuthAlert type="error" message={error} />}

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

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-brand-navy text-brand-cream rounded-xl font-body font-semibold tracking-wide hover:bg-brand-navy-light transition-all disabled:opacity-50 active:scale-[0.98] shadow-lg shadow-brand-navy/10 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-brand-cream/30 border-t-brand-cream rounded-full animate-spin" />
                    Sending…
                  </>
                ) : 'Send Reset Link'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                href="/admin/login"
                className="font-body text-xs text-brand-navy/50 hover:text-brand-gold transition-colors"
              >
                Back to login
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
