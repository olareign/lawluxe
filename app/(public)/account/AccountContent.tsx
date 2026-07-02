'use client'

import { useState, useEffect, useCallback } from 'react'
import { signOut }       from 'next-auth/react'
import Link              from 'next/link'
import { AUTH_ERRORS, AUTH_SUCCESS } from '@/lib/auth-errors'
import PasswordInput     from '@/components/ui/PasswordInput'
import PasswordStrengthBar from '@/components/ui/PasswordStrengthBar'
import type { Booking }  from '@/types'

type Tab = 'profile' | 'bookings'

const STATUS_COLOURS: Record<string, string> = {
  pending:   'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100   text-blue-800',
  completed: 'bg-green-100  text-green-800',
  cancelled: 'bg-red-100    text-red-800',
}

const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"
const labelClass = 'block font-body text-sm font-medium text-brand-navy mb-1.5'
const btnClass   = 'inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light disabled:opacity-40 disabled:cursor-not-allowed'

interface Customer {
  id:    string
  name:  string
  email: string
}

// ─── Profile Tab ─────────────────────────────────────────────────────────────

function ProfileTab() {
  const [customer,        setCustomer]        = useState<Customer | null>(null)
  const [name,            setName]            = useState('')
  const [nameMsg,         setNameMsg]         = useState('')
  const [nameLoading,     setNameLoading]     = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword,     setNewPassword]     = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwMsg,           setPwMsg]           = useState('')
  const [pwLoading,       setPwLoading]       = useState(false)

  useEffect(() => {
    fetch('/api/account')
      .then((r) => r.json())
      .then((d) => { setCustomer(d.customer); setName(d.customer?.name ?? '') })
      .catch(() => {})
  }, [])

  async function saveName(e: React.FormEvent) {
    e.preventDefault()
    setNameLoading(true)
    setNameMsg('')
    try {
      const res  = await fetch('/api/account', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name }),
      })
      const data = await res.json().catch(() => ({}))
      setNameMsg(res.ok ? AUTH_SUCCESS.PROFILE_SAVED : (data.error ?? AUTH_ERRORS.UPDATE_FAILED))
    } catch {
      setNameMsg(AUTH_ERRORS.SERVER_ERROR)
    } finally {
      setNameLoading(false)
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setPwMsg(AUTH_ERRORS.PASSWORDS_MISMATCH)
      return
    }
    if (newPassword.length < 8) {
      setPwMsg(AUTH_ERRORS.PASSWORD_TOO_SHORT)
      return
    }
    setPwLoading(true)
    setPwMsg('')
    try {
      const res  = await fetch('/api/account', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        setPwMsg(AUTH_SUCCESS.PROFILE_SAVED)
        setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
      } else {
        setPwMsg(data.error ?? AUTH_ERRORS.UPDATE_FAILED)
      }
    } catch {
      setPwMsg(AUTH_ERRORS.SERVER_ERROR)
    } finally {
      setPwLoading(false)
    }
  }

  async function deleteAccount() {
    if (!confirm('Are you sure? This permanently deletes your account and all bookings.')) return
    await fetch('/api/account', { method: 'DELETE' })
    signOut({ callbackUrl: '/' })
  }

  if (!customer) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 rounded-md bg-gray-100 animate-shimmer bg-gradient-to-r from-gray-100 via-gray-50 to-gray-100 bg-[length:200%_100%]" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-10">
      {/* Name */}
      <form onSubmit={saveName} className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-brand-navy">Personal Details</h2>
        <div>
          <label htmlFor="name" className={labelClass}>Full Name</label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
            required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Email Address</label>
          <p className="font-body text-sm text-gray-500 px-4 py-3 bg-brand-cream rounded-md border border-gray-200">
            {customer.email}
          </p>
        </div>
        {nameMsg && (
          <p className={`font-body text-xs ${nameMsg === AUTH_SUCCESS.PROFILE_SAVED ? 'text-status-success' : 'text-status-error'}`} role="status">
            {nameMsg}
          </p>
        )}
        <button type="submit" disabled={nameLoading} className={btnClass}>
          {nameLoading ? 'Saving…' : 'Save Changes'}
        </button>
      </form>

      <hr className="border-gray-200" />

      {/* Password */}
      <form onSubmit={changePassword} className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-brand-navy">Change Password</h2>
        <div>
          <label htmlFor="current-password" className={labelClass}>Current Password</label>
          <PasswordInput id="current-password" value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Your current password" />
        </div>
        <div>
          <label htmlFor="new-password" className={labelClass}>New Password</label>
          <PasswordInput id="new-password" value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)} placeholder="Min. 8 characters" />
          {newPassword && <PasswordStrengthBar password={newPassword} />}
        </div>
        <div>
          <label htmlFor="confirm-password" className={labelClass}>Confirm New Password</label>
          <PasswordInput id="confirm-password" value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat new password" />
        </div>
        {pwMsg && (
          <p className={`font-body text-xs ${pwMsg === AUTH_SUCCESS.PROFILE_SAVED ? 'text-status-success' : 'text-status-error'}`} role="status">
            {pwMsg}
          </p>
        )}
        <button type="submit" disabled={pwLoading || !currentPassword || !newPassword} className={btnClass}>
          {pwLoading ? 'Updating…' : 'Update Password'}
        </button>
      </form>

      <hr className="border-gray-200" />

      {/* Danger zone */}
      <div>
        <h2 className="font-display text-lg font-semibold text-brand-navy mb-3">Danger Zone</h2>
        <p className="font-body text-sm text-gray-500 mb-4">
          Permanently delete your account. This action cannot be undone.
        </p>
        <button
          type="button"
          onClick={deleteAccount}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-md border border-status-error text-status-error font-body text-sm font-medium transition-colors hover:bg-red-50"
        >
          Delete Account
        </button>
      </div>
    </div>
  )
}

// ─── Bookings Tab ─────────────────────────────────────────────────────────────

function BookingsTab() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading,  setLoading]  = useState(true)

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await fetch('/api/bookings?limit=50')
      const data = await res.json().catch(() => ({}))
      setBookings(data.data ?? [])
    } catch {
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-xl bg-gray-100 animate-shimmer bg-gradient-to-r from-gray-100 via-gray-50 to-gray-100 bg-[length:200%_100%]" />
        ))}
      </div>
    )
  }

  if (bookings.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="font-body text-gray-400 mb-4">You don&apos;t have any bookings yet.</p>
        <Link
          href="/booking"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium transition-all hover:bg-brand-navy-light"
        >
          Book an Appointment
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {bookings.map((b) => (
        <div key={b.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="font-body text-xs text-brand-gold font-medium uppercase tracking-wider mb-1">
                {b.booking_reference}
              </p>
              <p className="font-display text-base font-semibold text-brand-navy capitalize">
                {b.service_type.replace('_', ' ')}
              </p>
              {b.slots && (
                <p className="font-body text-sm text-gray-500 mt-1">
                  {new Date(b.slots.date).toLocaleDateString('en-GB', {
                    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                  })}
                  {' · '}
                  {b.slots.start_time.slice(0, 5)} – {b.slots.end_time.slice(0, 5)}
                </p>
              )}
            </div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLOURS[b.status] ?? 'bg-gray-100 text-gray-800'}`}>
              {b.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const TABS: { id: Tab; label: string }[] = [
  { id: 'profile',  label: 'Profile'  },
  { id: 'bookings', label: 'My Bookings' },
]

export default function AccountContent() {
  const [activeTab, setActiveTab] = useState<Tab>('profile')

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Tab nav */}
      <div className="flex gap-1 mb-8 border-b border-gray-200">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 font-body text-sm font-medium border-b-2 transition-colors duration-150 -mb-px ${
              activeTab === tab.id
                ? 'border-brand-navy text-brand-navy'
                : 'border-transparent text-gray-500 hover:text-brand-navy'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'profile'  && <ProfileTab  />}
      {activeTab === 'bookings' && <BookingsTab />}
    </div>
  )
}
