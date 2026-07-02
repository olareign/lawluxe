// app/admin/bookings/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Calendar as CalendarIcon, Clock, User, Phone, MessageCircle, MoreVertical, Trash2 } from 'lucide-react'
import DataTable from '@/components/admin/DataTable'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import type { Booking } from '@/types'

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  const fetchBookings = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/bookings')
      const data = await res.json()
      setBookings(data.data ?? [])
    } catch (err) {
      console.error('Failed to fetch bookings:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const updateStatus = async (id: string, status: Booking['status']) => {
    setIsUpdating(true)
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      if (res.ok) {
        setBookings(bookings.map((b) => b.id === id ? { ...b, status } : b))
        if (selectedBooking?.id === id) {
          setSelectedBooking({ ...selectedBooking, status })
        }
      }
    } catch (err) {
      console.error('Update failed:', err)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this booking?')) return
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setBookings(bookings.filter((b) => b.id !== id))
        setSelectedBooking(null)
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const columns = [
    {
      key: 'booking_reference',
      header: 'Ref',
      sortable: true,
      render: (b: Booking) => <span className="font-mono font-medium text-brand-gold">{b.booking_reference}</span>
    },
    {
      key: 'customer_name',
      header: 'Customer',
      sortable: true,
      render: (b: Booking) => (
        <div>
          <p className="font-medium text-brand-navy">{b.customer_name}</p>
          <p className="text-xs text-gray-400">{b.customer_phone}</p>
        </div>
      )
    },
    {
      key: 'service_type',
      header: 'Service',
      sortable: true,
      render: (b: Booking) => <span className="capitalize">{b.service_type.replace('_', ' ')}</span>
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (b: Booking) => (
        <div>
          <p className="font-medium">
            {new Date(b.slots.date).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}
          </p>
          <p className="text-xs text-gray-400">
            {b.slots.start_time.slice(0, 5)} – {b.slots.end_time.slice(0, 5)}
          </p>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (b: Booking) => <Badge variant={b.status}>{b.status}</Badge>
    },
    {
      key: 'actions',
      header: '',
      render: (b: Booking) => (
        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => setSelectedBooking(b)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-brand-navy transition-all"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          <a 
            href={`https://wa.me/${b.customer_phone.replace(/\+/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg hover:bg-green-50 text-gray-400 hover:text-[#25D366] transition-all"
          >
            <MessageCircle className="w-4 h-4" />
          </a>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Bookings</h1>
        <p className="font-body text-sm text-gray-500">Manage customer appointments and status.</p>
      </div>

      <div className="overflow-x-auto">
        <DataTable
          columns={columns}
          data={bookings}
          isLoading={isLoading}
          searchKey="customer_name"
          searchPlaceholder="Search by customer name..."
          tableClassName="min-w-[720px]"
        />
      </div>

      <Modal
        isOpen={!!selectedBooking}
        onClose={() => setSelectedBooking(null)}
        title={`Booking ${selectedBooking?.booking_reference}`}
        maxWidth="lg"
      >
        {selectedBooking && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Customer</p>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-brand-gold" />
                    <span className="font-medium text-brand-navy">{selectedBooking.customer_name}</span>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Phone</p>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-brand-gold" />
                    <span className="text-sm text-gray-500">{selectedBooking.customer_phone}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Appointment</p>
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-brand-gold" />
                    <span className="font-medium text-brand-navy">
                      {new Date(selectedBooking.slots.date).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Time</p>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-brand-gold" />
                    <span className="text-sm text-gray-500">
                      {selectedBooking.slots.start_time.slice(0, 5)} – {selectedBooking.slots.end_time.slice(0, 5)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Service</p>
              <p className="font-display text-lg font-medium text-brand-navy capitalize">
                {selectedBooking.service_type.replace('_', ' ')}
              </p>
            </div>

            {selectedBooking.notes && (
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Notes</p>
                <p className="text-sm text-gray-600">{selectedBooking.notes}</p>
              </div>
            )}

            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {(['pending', 'confirmed', 'completed', 'cancelled'] as const).map((s) => (
                  <button
                    key={s}
                    disabled={isUpdating || selectedBooking.status === s}
                    onClick={() => updateStatus(selectedBooking.id, s)}
                    className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all ${
                      selectedBooking.status === s
                        ? 'bg-brand-navy text-brand-cream border-brand-navy'
                        : 'bg-white text-gray-500 border-gray-200 hover:border-brand-gold hover:text-brand-navy'
                    } disabled:opacity-50`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex justify-between gap-4">
              <Button
                variant="secondary"
                onClick={() => handleDelete(selectedBooking.id)}
                className="text-status-error border-status-error/20 hover:bg-status-error/5"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Booking
              </Button>
              <a
                href={`https://wa.me/${selectedBooking.customer_phone.replace(/\+/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-[#25D366] text-white font-body text-sm font-medium transition-all hover:bg-[#1DA851]"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
