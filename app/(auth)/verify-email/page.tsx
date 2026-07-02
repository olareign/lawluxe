'use client'

import { Suspense }          from 'react'
import Link                   from 'next/link'
import { useSearchParams }    from 'next/navigation'
import { CheckCircle, XCircle, Clock, Mail, AlertCircle } from 'lucide-react'

type ErrorType = 'missing' | 'invalid' | 'used' | 'expired' | 'server' | null

interface StatusConfig {
  icon:    React.ReactNode
  title:   string
  body:    string
  action?: React.ReactNode
}

function getStatusConfig(error: ErrorType): StatusConfig {
  switch (error) {
    case null:
      return {
        icon:   <CheckCircle className="w-10 h-10 text-green-500" />,
        title:  'Email Verified!',
        body:   'Your email address has been confirmed. You can now sign in to your account.',
        action: (
          <Link href="/login" className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light">
            Sign In
          </Link>
        ),
      }
    case 'used':
      return {
        icon:   <CheckCircle className="w-10 h-10 text-green-400" />,
        title:  'Already Verified',
        body:   'This link has already been used. Your email is verified — go ahead and sign in.',
        action: (
          <Link href="/login" className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light">
            Sign In
          </Link>
        ),
      }
    case 'expired':
      return {
        icon:   <Clock className="w-10 h-10 text-yellow-500" />,
        title:  'Link Expired',
        body:   'This verification link has expired. Links are valid for 24 hours. Request a new one below.',
        action: (
          <Link href="/resend-verification" className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light">
            Resend Verification Email
          </Link>
        ),
      }
    case 'missing':
    case 'invalid':
      return {
        icon:   <XCircle className="w-10 h-10 text-status-error" />,
        title:  'Invalid Link',
        body:   'This verification link is invalid or has been tampered with. Please request a new one.',
        action: (
          <Link href="/resend-verification" className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light">
            Resend Verification Email
          </Link>
        ),
      }
    default:
      return {
        icon:   <AlertCircle className="w-10 h-10 text-status-error" />,
        title:  'Something Went Wrong',
        body:   'We encountered an unexpected error. Please try again or contact support.',
        action: (
          <Link href="/resend-verification" className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light">
            Resend Verification Email
          </Link>
        ),
      }
  }
}

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const errorParam   = searchParams.get('error') as ErrorType

  const config = getStatusConfig(errorParam)

  return (
    <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 text-center">
      <Link href="/" className="font-display text-2xl font-semibold text-brand-navy tracking-tight block mb-8">
        Lawluxe Nails
      </Link>

      <div className="flex justify-center mb-5">
        <div className="w-16 h-16 rounded-full bg-brand-cream flex items-center justify-center">
          {config.icon}
        </div>
      </div>

      <h1 className="font-display text-2xl font-semibold text-brand-navy mb-3">{config.title}</h1>
      <p className="font-body text-sm text-gray-500 mb-8">{config.body}</p>

      {config.action && <div className="mb-5">{config.action}</div>}

      <p className="font-body text-xs text-gray-400">
        Need help?{' '}
        <Link href="/resend-verification" className="text-brand-navy hover:text-brand-gold transition-colors duration-150 underline">
          <Mail className="inline w-3 h-3 mr-0.5" />
          Resend verification
        </Link>
        {' · '}
        <Link href="/login" className="text-brand-navy hover:text-brand-gold transition-colors duration-150 underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="bg-white rounded-2xl shadow-md w-full max-w-md p-8 flex items-center justify-center h-48">
        <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  )
}
