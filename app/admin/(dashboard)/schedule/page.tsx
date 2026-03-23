// app/admin/schedule/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Calendar as CalendarIcon, Clock, Loader2 } from 'lucide-react'
import DataTable from '@/components/admin/DataTable'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import type { Slot } from '@/types'

export default function AdminSchedulePage() {
  const [slots, setSlots] = useState<Slot[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  
  // New slot form state
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('10:00')

  const fetchSlots = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/slots')
      const data = await res.json()
      setSlots(data)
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
        body: JSON.stringify({
          date,
          start_time: startTime,
          end_time: endTime,
          is_available: true
        })
      })

      if (res.ok) {
        fetchSlots()
        // Reset form but keep date for quick entry
        setStartTime(endTime)
        // Increment end time by 1 hour automatically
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
      if (res.ok) {
        setSlots(slots.filter((s) => s.id !== id))
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const toggleAvailability = async (slot: Slot) => {
    try {
      const res = await fetch(`/api/slots/${slot.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_available: !slot.is_available })
      })
      if (res.ok) {
        setSlots(slots.map((s) => s.id === slot.id ? { ...s, is_available: !s.is_available } : s))
      }
    } catch (err) {
      console.error('Toggle failed:', err)
    }
  }

  const columns = [
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (s: Slot) => (
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-gray-400" />
          <span className="font-medium">{new Date(s.date).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
        </div>
      )
    },
    {
      key: 'time',
      header: 'Time',
      render: (s: Slot) => (
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span>{s.start_time.slice(0, 5)} – {s.end_time.slice(0, 5)}</span>
        </div>
      )
    },
    {
      key: 'is_available',
      header: 'Status',
      render: (s: Slot) => (
        <button onClick={() => toggleAvailability(s)}>
          {s.is_available ? (
            <Badge variant="success" className="cursor-pointer hover:opacity-80">Available</Badge>
          ) : (
            <Badge variant="error" className="cursor-pointer hover:opacity-80">Booked / Blocked</Badge>
          )}
        </button>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (s: Slot) => (
        <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => handleDelete(s.id)}
            className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-status-error transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Schedule</h1>
        <p className="font-body text-sm text-gray-500">Manage appointment slots for bookings.</p>
      </div>

      {/* Quick Add Form */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h2 className="font-display text-lg font-medium text-brand-navy mb-4">Quick Add Slot</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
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
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4 mr-2" /> Add Slot</>}
          </Button>
        </form>
      </div>

      <DataTable
        columns={columns}
        data={slots}
        isLoading={isLoading}
        searchKey="date"
        searchPlaceholder="Filter by date (YYYY-MM-DD)..."
        tableClassName="min-w-[640px]"
      />
    </div>
  )
}
