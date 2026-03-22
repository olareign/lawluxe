// app/error.tsx
'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="font-display text-4xl font-bold text-brand-navy mb-4">Something went wrong</h1>
        <p className="font-body text-gray-500 mb-8 max-w-md mx-auto">
          An unexpected error occurred. Please try again or return home.
        </p>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center px-8 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide transition-all duration-150 hover:bg-brand-navy-light"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-8 py-3 rounded-md bg-transparent text-brand-navy font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy/5"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  )
}
