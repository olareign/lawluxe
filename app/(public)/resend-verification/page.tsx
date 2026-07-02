'use client'

import { useState, useEffect } from 'react'
import Link                     from 'next/link'
import { Mail }                 from 'lucide-react'
import { AUTH_ERRORS }          from '@/lib/auth-errors'

const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"

export default function ResendVerificationPage() {
  const [email,      setEmail]      = useState('')
  const [loading,    setLoading]    = useState(false)
  const [error,      setError]      = useState('')
  const [sent,       setSent]       = useState(false)
  const [retryAfter, setRetryAfter] = useState(0)

  // Countdown timer for rate-limit
  useEffect(() => {
    if (retryAfter <= 0) return
    const timer = setInterval(() => setRetryAfter((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(timer)
  }, [retryAfter])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res  = await fetch('/api/resend-verification', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: email.trim().toLowerCase() }),
      })
      const data = await res.json().catch(() => ({}))

      if (res.status === 429) {
        setRetryAfter(data.retryAfter ?? 60)
        setError(data.error ?? AUTH_ERRORS.RESEND_RATE_LIMITED)
        return
      }

      if (!res.ok) {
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

  if (sent) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto mb-5">
            <Mail className="w-8 h-8 text-brand-gold" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-brand-navy mb-3">Email sent!</h1>
          <p className="font-body text-sm text-gray-500 mb-6">
            We&apos;ve sent a new verification link to <strong className="text-brand-navy">{email}</strong>.
            Check your inbox and click the link to activate your account.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light"
          >
            Back to Sign In
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
            Resend Verification Email
          </h1>
          <p className="font-body text-sm text-gray-400 mt-1">
            Enter your email and we&apos;ll send you a new link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block font-body text-sm font-medium text-brand-navy mb-1.5">
              Email Address
            </label>
            <input
              id="email" type="email" value={email}
              onChange={(e) => { setEmail(e.target.value); setError('') }}
              required aria-required="true" placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          {error && (
            <p className="font-body text-xs text-status-error" role="alert">
              {error}
              {retryAfter > 0 && ` (${retryAfter}s)`}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || retryAfter > 0}
            className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? (
              <><span className="w-4 h-4 border-2 border-brand-cream/40 border-t-brand-cream rounded-full animate-spin mr-2" />Sending…</>
            ) : retryAfter > 0 ? `Retry in ${retryAfter}s` : 'Send Verification Email'}
          </button>
        </form>

        <p className="font-body text-sm text-gray-400 text-center mt-6">
          Already verified?{' '}
          <Link href="/login" className="text-brand-navy font-medium hover:text-brand-gold transition-colors duration-150">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  )
}
