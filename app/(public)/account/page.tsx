// app/(public)/account/page.tsx
import { getServerSession } from 'next-auth'
import { customerAuthOptions } from '@/lib/auth-customer'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import AccountContent from './AccountContent'

export const metadata: Metadata = {
  title:       'My Account — Lawluxe Nails',
  description: 'Manage your profile, view your bookings, and update your preferences.',
}

export default async function AccountPage() {
  const session = await getServerSession(customerAuthOptions)

  if (!session) {
    redirect('/login?next=/account')
  }

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Page header */}
      <div className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            Your Account
          </p>
          <h1 className="font-display text-4xl font-semibold text-brand-navy">
            {session.user?.name ?? 'My Account'}
          </h1>
          <p className="font-body text-sm text-gray-400 mt-2">{session.user?.email}</p>
        </div>
      </div>

      <AccountContent />
    </div>
  )
}
