'use client'

import { useState, Suspense }  from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link                    from 'next/link'
import AuthAlert               from '@/components/ui/AuthAlert'
import PasswordInput           from '@/components/ui/PasswordInput'
import { AUTH_ERRORS }         from '@/lib/auth-errors'

function AdminResetPasswordForm() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const token        = searchParams.get('token') ?? ''

  const [password,  setPassword]  = useState('')
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState('')
  const [done,      setDone]      = useState(false)

  if (!token) {
    return (
      <div className="text-center">
        <AuthAlert type="error" message={AUTH_ERRORS.RESET_TOKEN_INVALID} />
        <Link href="/admin/forgot-password" className="mt-4 inline-block font-body text-sm text-brand-navy hover:text-brand-gold transition-colors">
          Request a new link
        </Link>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/reset-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (data.code === 'INVALID' || data.code === 'EXPIRED') {
          setError(AUTH_ERRORS.RESET_TOKEN_INVALID)
        } else if (data.code === 'USED') {
          setError(AUTH_ERRORS.RESET_TOKEN_USED)
        } else {
          setError(data.error ?? AUTH_ERRORS.RESET_FAILED)
        }
        return
      }
      setDone(true)
      setTimeout(() => router.push('/admin/login'), 2000)
    } catch {
      setError(AUTH_ERRORS.SERVER_ERROR)
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className="text-center">
        <p className="font-body text-sm text-green-600 mb-4">Password reset successfully. Redirecting to login…</p>
      </div>
    )
  }

  return (
    <>
      <div className="text-center mb-8">
        <h1 className="font-display text-2xl font-semibold text-brand-navy mb-2">Set New Password</h1>
        <p className="font-body text-sm text-gray-400">Choose a new password for your admin account.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <AuthAlert type="error" message={error} />}

        <div>
          <label className="block font-body text-xs font-semibold text-brand-navy/60 uppercase tracking-wider mb-2 ml-1">
            New Password
          </label>
          <PasswordInput
            required
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError('') }}
            placeholder="Min. 8 characters"
            className="pl-4 py-3.5 rounded-xl bg-gray-50 border border-transparent font-body text-sm text-brand-navy focus:bg-white focus:border-brand-gold focus:ring-4 focus:ring-brand-gold/5 outline-none transition-all placeholder:text-gray-400"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-brand-navy text-brand-cream rounded-xl font-body font-semibold tracking-wide hover:bg-brand-navy-light transition-all disabled:opacity-50 active:scale-[0.98] shadow-lg shadow-brand-navy/10 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-brand-cream/30 border-t-brand-cream rounded-full animate-spin" />
              Resetting…
            </>
          ) : 'Reset Password'}
        </button>
      </form>
    </>
  )
}

export default function AdminResetPasswordPage() {
  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 md:p-10 border border-brand-gold/10">
        <Suspense fallback={
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-2 border-brand-navy/10 border-t-brand-navy rounded-full animate-spin" />
          </div>
        }>
          <AdminResetPasswordForm />
        </Suspense>
      </div>
    </div>
  )
}
