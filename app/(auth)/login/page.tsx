// app/(auth)/login/page.tsx
'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'

function LoginForm() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const next         = searchParams.get('next') ?? '/'
  const registered   = searchParams.get('registered') === '1'

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('customer', { 
      email, 
      password, 
      redirect: false,
      basePath: '/api/auth/customer',
    })
    setLoading(false)

    if (result?.error) {
      setError('Invalid email or password. Please try again.')
    } else {
      router.push(next)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"

  return (
    <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8">
      <div className="text-center mb-8">
        <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight">
          Lawluxe Nails
        </Link>
        <p className="font-body text-sm text-gray-400 mt-1">
          {next === '/booking' ? 'Sign in to book your appointment' : 'Welcome back'}
        </p>
      </div>

      {registered && (
        <div className="mb-5 px-4 py-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="font-body text-sm text-green-700">Account created! Please sign in below.</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block font-body text-sm font-medium text-brand-navy mb-1.5">
            Email Address
          </label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            required aria-required="true" placeholder="you@example.com" className={inputClass} />
        </div>

        <div>
          <label htmlFor="password" className="block font-body text-sm font-medium text-brand-navy mb-1.5">
            Password
          </label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            required aria-required="true" placeholder="••••••••" className={inputClass} />
        </div>

        {error && (
          <p className="font-body text-xs text-status-error" role="alert">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p className="font-body text-sm text-gray-400 text-center mt-6">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="text-brand-navy font-medium hover:text-brand-gold transition-colors duration-150">
          Create one free
        </Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
