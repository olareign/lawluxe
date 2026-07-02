'use client'

import { useState } from 'react'
import Link          from 'next/link'
import { Mail }      from 'lucide-react'
import { AUTH_ERRORS } from '@/lib/auth-errors'

const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [sent,    setSent]    = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/forgot-password', {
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

  if (sent) {
    return (
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto mb-5">
          <Mail className="w-8 h-8 text-brand-gold" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-brand-navy mb-3">Check your inbox</h1>
        <p className="font-body text-sm text-gray-500 mb-6">
          If an account exists for <strong className="text-brand-navy">{email}</strong>, we&apos;ve sent a
          password reset link. It expires in 1 hour.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light"
        >
          Back to Sign In
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
      <div className="text-center mb-8">
        <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
          Lawluxe Nails
        </Link>
        <p className="font-body text-sm text-gray-400 mt-1">Reset your password</p>
      </div>

      <p className="font-body text-sm text-gray-500 mb-6">
        Enter your email address and we&apos;ll send you a link to reset your password.
      </p>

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

        {error && <p className="font-body text-xs text-status-error" role="alert">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <><span className="w-4 h-4 border-2 border-brand-cream/40 border-t-brand-cream rounded-full animate-spin mr-2" />Sending…</>
          ) : 'Send Reset Link'}
        </button>
      </form>

      <p className="font-body text-sm text-gray-400 text-center mt-6">
        Remembered it?{' '}
        <Link href="/login" className="text-brand-navy font-medium hover:text-brand-gold transition-colors duration-150">
          Sign in
        </Link>
      </p>
    </div>
  )
}
