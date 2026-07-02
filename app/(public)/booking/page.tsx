// app/(public)/booking/page.tsx
import { getServerSession } from 'next-auth'
import { customerAuthOptions } from '@/lib/auth-customer'
import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getServicePrices } from '@/lib/supabase'
import BookingForm from '@/components/booking/BookingForm'
import type { Metadata } from 'next'
import type { Slot } from '@/types'

export const metadata: Metadata = {
  title:       'Book an Appointment — Lawluxe Nails',
  description: 'Book a manicure, pedicure, wig revamp, or wigging appointment at Lawluxe Nails.',
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>
}) {
  const session = await getServerSession(customerAuthOptions)

  if (!session) {
    redirect('/login?next=/booking')
  }

  const { service: initialService } = await searchParams

  const supabase = createServerSupabaseClient()
  const today    = new Date().toISOString().split('T')[0]

  const [{ data: slots }, servicePrices] = await Promise.all([
    supabase
      .from('slots')
      .select('*')
      .eq('is_available', true)
      .gte('date', today)
      .order('date',       { ascending: true })
      .order('start_time', { ascending: true }),
    getServicePrices(),
  ])

  return (
    <div className="min-h-screen bg-brand-cream">
      <div className="py-12 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-body text-xs font-medium tracking-widest uppercase text-brand-gold mb-2">
            Make a Reservation
          </p>
          <h1 className="font-display text-4xl font-semibold text-brand-navy">Book a Session</h1>
          <p className="font-body text-sm text-gray-400 mt-2">
            Logged in as{' '}
            <span className="text-brand-navy font-medium">{session.user?.email}</span>
          </p>
        </div>
      </div>

      <BookingForm
        slots={(slots ?? []) as Slot[]}
        customerName={session.user?.name ?? ''}
        customerEmail={session.user?.email ?? ''}
        initialService={initialService}
        servicePrices={servicePrices}
      />
    </div>
  )
}
