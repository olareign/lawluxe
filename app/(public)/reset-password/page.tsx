'use client'

import { useState, Suspense } from 'react'
import Link                    from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import PasswordInput           from '@/components/ui/PasswordInput'
import PasswordStrengthBar     from '@/components/ui/PasswordStrengthBar'
import { AUTH_ERRORS }         from '@/lib/auth-errors'

const labelClass = 'block font-body text-sm font-medium text-brand-navy mb-1.5'

function ResetPasswordForm() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const token        = searchParams.get('token') ?? ''

  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading,         setLoading]         = useState(false)
  const [error,           setError]           = useState('')
  const [fieldError,      setFieldError]      = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setFieldError('')

    if (!token) {
      setError('This reset link is invalid. Please request a new one.')
      return
    }

    if (password.length < 8) {
      setFieldError(AUTH_ERRORS.PASSWORD_TOO_SHORT)
      return
    }

    if (password !== confirmPassword) {
      setFieldError(AUTH_ERRORS.PASSWORDS_MISMATCH)
      return
    }

    setLoading(true)
    try {
      const res  = await fetch('/api/reset-password', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token, password }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        const code = data.code as string | undefined
        if (code === 'INVALID' || code === 'EXPIRED') {
          setError('This reset link is invalid or has expired. Please request a new one.')
        } else if (code === 'USED') {
          setError('This reset link has already been used.')
        } else if (data.field === 'password') {
          setFieldError(data.error ?? AUTH_ERRORS.SERVER_ERROR)
        } else {
          setError(data.error ?? AUTH_ERRORS.SERVER_ERROR)
        }
        return
      }

      router.push('/login?reset=1')
    } catch {
      setError(AUTH_ERRORS.SERVER_ERROR)
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-brand-navy mb-3">Invalid Link</h1>
        <p className="font-body text-sm text-gray-500 mb-6">
          This reset link is missing or incomplete. Please request a new one.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light"
        >
          Request Reset Link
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
        <p className="font-body text-sm text-gray-400 mt-1">Choose a new password</p>
      </div>

      {error && (
        <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="font-body text-sm text-status-error">{error}</p>
          {(error.includes('invalid') || error.includes('expired') || error.includes('used')) && (
            <Link href="/forgot-password" className="font-body text-xs text-brand-navy underline mt-1 inline-block hover:text-brand-gold transition-colors">
              Request a new reset link →
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="password" className={labelClass}>
            New Password <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <PasswordInput
            id="password" value={password}
            onChange={(e) => { setPassword(e.target.value); setFieldError('') }}
            required aria-required="true" placeholder="Min. 8 characters"
            error={!!fieldError}
          />
          {password && <PasswordStrengthBar password={password} />}
        </div>

        <div>
          <label htmlFor="confirm" className={labelClass}>
            Confirm New Password <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <PasswordInput
            id="confirm" value={confirmPassword}
            onChange={(e) => { setConfirmPassword(e.target.value); setFieldError('') }}
            required aria-required="true" placeholder="Repeat your new password"
            error={!!fieldError}
          />
          {fieldError && <p className="mt-1.5 font-body text-xs text-status-error" role="alert">{fieldError}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <><span className="w-4 h-4 border-2 border-brand-cream/40 border-t-brand-cream rounded-full animate-spin mr-2" />Resetting…</>
          ) : 'Reset Password'}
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

export default function ResetPasswordPage() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <Suspense fallback={
        <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 flex items-center justify-center h-64">
          <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
        </div>
      }>
        <ResetPasswordForm />
      </Suspense>
    </section>
  )
}
