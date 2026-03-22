// app/not-found.tsx
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="font-display text-6xl font-bold text-brand-navy mb-4">404</h1>
        <h2 className="font-display text-2xl font-medium text-brand-navy mb-6">Page Not Found</h2>
        <p className="font-body text-gray-500 mb-8 max-w-md mx-auto">
          The page you are looking for might have been moved, deleted, or never existed.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-8 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide transition-all duration-150 hover:bg-brand-navy-light"
        >
          Return Home
        </Link>
      </div>
    </div>
  )
}
