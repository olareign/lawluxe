// app/(auth)/register/page.tsx
'use client'

import { useState }         from 'react'
import Link                  from 'next/link'
import { Mail }              from 'lucide-react'
import AuthAlert             from '@/components/ui/AuthAlert'
import PasswordInput         from '@/components/ui/PasswordInput'
import PasswordStrengthBar   from '@/components/ui/PasswordStrengthBar'
import { AUTH_ERRORS }       from '@/lib/auth-errors'

type FieldErrors = Partial<Record<'name' | 'email' | 'password' | 'confirm', string>>

export default function RegisterPage() {
  const [name,            setName]            = useState('')
  const [email,           setEmail]           = useState('')
  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors,     setFieldErrors]     = useState<FieldErrors>({})
  const [globalError,     setGlobalError]     = useState('')
  const [loading,         setLoading]         = useState(false)
  const [sent,            setSent]            = useState(false)

  function validate(): boolean {
    const errors: FieldErrors = {}
    if (!name.trim())            errors.name    = 'Full name is required.'
    if (!email.trim())           errors.email   = 'Email address is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please enter a valid email address.'
    if (!password)               errors.password = AUTH_ERRORS.PASSWORD_TOO_SHORT
    else if (password.length < 8) errors.password = AUTH_ERRORS.PASSWORD_TOO_SHORT
    if (password !== confirmPassword) errors.confirm = AUTH_ERRORS.PASSWORDS_MISMATCH
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setGlobalError('')
    if (!validate()) return

    setLoading(true)
    try {
      const res  = await fetch('/api/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ 
          name: name.trim(), 
          email: email.trim().toLowerCase(), 
          password 
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        // Field-specific error from server
        if (data.field) {
          setFieldErrors({ [data.field]: data.error })
        } else {
          setGlobalError(data.error ?? AUTH_ERRORS.REGISTRATION_FAILED)
        }
        return
      }

      setSent(true)
    } catch {
      setGlobalError(AUTH_ERRORS.SERVER_ERROR)
    } finally {
      setLoading(false)
    }
  }

  const inputClass = (field: keyof FieldErrors) =>
    `w-full px-4 py-3 rounded-md bg-white border font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:shadow-gold-glow ${
      fieldErrors[field] ? 'border-status-error focus:border-status-error' : 'border-gray-200 focus:border-brand-gold'
    }`
  const labelClass = 'block font-body text-sm font-medium text-brand-navy mb-1.5'

  if (sent) {
    return (
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto mb-5">
          <Mail className="w-8 h-8 text-brand-gold" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-brand-navy mb-3">Check your email</h1>
        <p className="font-body text-sm text-gray-500 mb-2">
          We&apos;ve sent a verification link to <strong className="text-brand-navy">{email}</strong>.
        </p>
        <p className="font-body text-sm text-gray-500 mb-6">
          Click the link in the email to activate your account. The link expires in 24 hours.
        </p>
        <div className="space-y-2">
          <p className="font-body text-xs text-gray-400">
            Already have an account?{' '}
            <Link href="/login" className="text-brand-navy hover:text-brand-gold transition-colors duration-150 underline">
              proceed to login
            </Link>
           </p>
          <p className="font-body text-xs text-gray-400">
            Didn&apos;t receive it?{' '}
            <Link href="/resend-verification" className="text-brand-navy hover:text-brand-gold transition-colors duration-150 underline">
              Resend verification email
            </Link>
           </p>
          <p className="font-body text-xs text-gray-400">
            Wrong email?{' '}
            <button onClick={() => setSent(false)} className="text-brand-navy hover:text-brand-gold transition-colors duration-150 underline">
              Go back
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
      <div className="text-center mb-8">
        <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
          Lawluxe Nails
        </Link>
        <p className="font-body text-sm text-gray-400 mt-1">Create your account to book appointments</p>
      </div>

      {globalError && <AuthAlert type="error" message={globalError} className="mb-5" />}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Name */}
        <div>
          <label htmlFor="name" className={labelClass}>
            Full Name <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input
            id="name" type="text" value={name}
            onChange={(e) => { setName(e.target.value); setFieldErrors((f) => ({ ...f, name: '' })) }}
            required aria-required="true" placeholder="Amara Johnson"
            aria-describedby={fieldErrors.name ? 'name-error' : undefined}
            className={inputClass('name')}
          />
          {fieldErrors.name && <p id="name-error" className="mt-1.5 font-body text-xs text-status-error" role="alert">{fieldErrors.name}</p>}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className={labelClass}>
            Email Address <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input
            id="email" type="email" value={email}
            onChange={(e) => { setEmail(e.target.value); setFieldErrors((f) => ({ ...f, email: '' })) }}
            required aria-required="true" placeholder="you@example.com"
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
            className={inputClass('email')}
          />
          {fieldErrors.email && <p id="email-error" className="mt-1.5 font-body text-xs text-status-error" role="alert">{fieldErrors.email}</p>}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className={labelClass}>
            Password <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <PasswordInput
            id="password" value={password}
            onChange={(e) => { setPassword(e.target.value); setFieldErrors((f) => ({ ...f, password: '' })) }}
            required aria-required="true" placeholder="Min. 8 characters"
            error={!!fieldErrors.password}
            aria-describedby={fieldErrors.password ? 'password-error' : undefined}
          />
          {password && <PasswordStrengthBar password={password} />}
          {fieldErrors.password && <p id="password-error" className="mt-1.5 font-body text-xs text-status-error" role="alert">{fieldErrors.password}</p>}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirm" className={labelClass}>
            Confirm Password <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <PasswordInput
            id="confirm" value={confirmPassword}
            onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors((f) => ({ ...f, confirm: '' })) }}
            required aria-required="true" placeholder="Repeat your password"
            error={!!fieldErrors.confirm}
          />
          {fieldErrors.confirm && <p className="mt-1.5 font-body text-xs text-status-error" role="alert">{fieldErrors.confirm}</p>}
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <><span className="w-4 h-4 border-2 border-brand-cream/40 border-t-brand-cream rounded-full animate-spin mr-2" />Creating account…</>
          ) : 'Create Account'}
        </button>
      </form>

      <p className="font-body text-sm text-gray-400 text-center mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-brand-navy font-medium hover:text-brand-gold transition-colors duration-150">
          Sign in
        </Link>
      </p>
    </div>
  )
}
