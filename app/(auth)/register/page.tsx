// app/(auth)/register/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'

export default function RegisterPage() {
  const router = useRouter()

  const [name,            setName]            = useState('')
  const [email,           setEmail]           = useState('')
  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error,           setError]           = useState('')
  const [loading,         setLoading]         = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)
    try {
      const res  = await fetch('/api/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name, email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Registration failed.')
        return
      }

      // Auto sign-in after successful registration
      const result = await signIn('customer', { 
        email, 
        password, 
        redirect: false,
        basePath: '/api/auth/customer',
      })

      if (result?.error) {
        router.push('/login?registered=1')
      } else {
        router.push('/booking')
      }
    } catch (error) {
      console.log( "ERROR: ", error)
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"
  const labelClass = "block font-body text-sm font-medium text-brand-navy mb-1.5"

  return (
    <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
      <div className="text-center mb-8">
        <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
          Lawluxe Nails
        </Link>
        <p className="font-body text-sm text-gray-400 mt-1">Create your account to book appointments</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelClass}>
            Full Name <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
            required aria-required="true" placeholder="Amara Johnson" className={inputClass} />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email Address <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            required aria-required="true" placeholder="you@example.com" className={inputClass} />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Password <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            required aria-required="true" placeholder="Min. 8 characters" className={inputClass} />
        </div>

        <div>
          <label htmlFor="confirm" className={labelClass}>
            Confirm Password <span className="text-status-error" aria-hidden="true">*</span>
          </label>
          <input id="confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
            required aria-required="true" placeholder="Repeat your password" className={inputClass} />
        </div>

        {error && (
          <p className="font-body text-xs text-status-error" role="alert">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
        >
          {loading ? 'Creating account…' : 'Create Account'}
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
