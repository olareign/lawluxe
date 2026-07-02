// app/admin/schedule/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Clock, Loader2, CalendarDays } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import type { Slot } from '@/types'

function formatDayHeader(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-NG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

function formatTime(time: string) {
  return time.slice(0, 5)
}

export default function AdminSchedulePage() {
  const [slots, setSlots] = useState<Slot[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [filterDate, setFilterDate] = useState('')

  // New slot form state
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('10:00')

  const fetchSlots = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/slots')
      const data = await res.json()
      setSlots(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to fetch slots:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSlots()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!date || !startTime || !endTime) return

    setIsCreating(true)
    try {
      const res = await fetch('/api/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, start_time: startTime, end_time: endTime, is_available: true }),
      })

      if (res.ok) {
        fetchSlots()
        // Keep date, advance times for quick sequential entry
        setStartTime(endTime)
        const [h, m] = endTime.split(':').map(Number)
        setEndTime(`${String((h + 1) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
      }
    } catch (err) {
      console.error('Create failed:', err)
    } finally {
      setIsCreating(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this slot?')) return
    try {
      const res = await fetch(`/api/slots/${id}`, { method: 'DELETE' })
      if (res.ok) setSlots(slots.filter((s) => s.id !== id))
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const toggleAvailability = async (slot: Slot) => {
    try {
      const res = await fetch(`/api/slots/${slot.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_available: !slot.is_available }),
      })
      if (res.ok) {
        setSlots(slots.map((s) => s.id === slot.id ? { ...s, is_available: !s.is_available } : s))
      }
    } catch (err) {
      console.error('Toggle failed:', err)
    }
  }

  // Group slots by date, filtered if a date is selected
  const visibleSlots = filterDate
    ? slots.filter((s) => s.date === filterDate)
    : slots

  const grouped = visibleSlots.reduce<Record<string, Slot[]>>((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = []
    acc[slot.date].push(slot)
    return acc
  }, {})

  const groupedDates = Object.keys(grouped).sort()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Schedule</h1>
        <p className="font-body text-sm text-gray-500">Manage appointment slots for bookings.</p>
      </div>

      {/* Quick Add Form */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h2 className="font-display text-lg font-medium text-brand-navy mb-4">Add Slot</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              setFilterDate(e.target.value) // auto-filter to the date being added
            }}
            required
          />
          <Input
            label="Start Time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
          <Input
            label="End Time"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />
          <Button type="submit" disabled={isCreating} className="w-full">
            {isCreating
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <><Plus className="w-4 h-4 mr-2" />Add Slot</>}
          </Button>
        </form>
      </div>

      {/* Day Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <label className="font-body text-sm font-medium text-brand-navy whitespace-nowrap">
          Filter by day:
        </label>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/10 transition-all"
          />
          {filterDate && (
            <button
              onClick={() => setFilterDate('')}
              className="px-3 py-2 rounded-lg border border-gray-200 font-body text-xs text-gray-500 hover:text-brand-navy hover:border-gray-300 transition-all"
            >
              Clear
            </button>
          )}
        </div>
        {filterDate && (
          <span className="font-body text-xs text-gray-400">
            {visibleSlots.length} slot{visibleSlots.length !== 1 ? 's' : ''} on {formatDayHeader(filterDate)}
          </span>
        )}
      </div>

      {/* Grouped Slot List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-sm animate-pulse">
              <div className="px-6 py-4 border-b border-gray-100">
                <div className="h-4 bg-gray-100 rounded w-48" />
              </div>
              {Array.from({ length: 2 }).map((__, j) => (
                <div key={j} className="px-6 py-4 flex items-center gap-4">
                  <div className="h-4 bg-gray-100 rounded w-32" />
                  <div className="h-6 bg-gray-100 rounded w-20" />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : groupedDates.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-6 py-12 text-center">
          <CalendarDays className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="font-body text-sm text-gray-400">
            {filterDate ? 'No slots on this day.' : 'No slots yet. Add one above.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedDates.map((dateStr) => {
            const daySlots = grouped[dateStr]
            const availableCount = daySlots.filter((s) => s.is_available).length
            return (
              <div key={dateStr} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {/* Day header */}
                <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-brand-gold" />
                    <span className="font-display text-sm font-semibold text-brand-navy">
                      {formatDayHeader(dateStr)}
                    </span>
                  </div>
                  <span className="font-body text-xs text-gray-400">
                    {availableCount} of {daySlots.length} available
                  </span>
                </div>

                {/* Slots for this day */}
                <div className="divide-y divide-gray-50">
                  {daySlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="px-6 py-3 flex items-center gap-4 hover:bg-gray-50/50 transition-colors group"
                    >
                      <div className="flex items-center gap-2 flex-1">
                        <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <span className="font-body text-sm font-medium text-brand-navy">
                          {formatTime(slot.start_time)} – {formatTime(slot.end_time)}
                        </span>
                      </div>

                      <button onClick={() => toggleAvailability(slot)}>
                        {slot.is_available ? (
                          <Badge variant="success" className="cursor-pointer hover:opacity-75 transition-opacity">
                            Available
                          </Badge>
                        ) : (
                          <Badge variant="error" className="cursor-pointer hover:opacity-75 transition-opacity">
                            Booked / Blocked
                          </Badge>
                        )}
                      </button>

                      <button
                        onClick={() => handleDelete(slot.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-status-error transition-all opacity-0 group-hover:opacity-100"
                        title="Delete slot"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
