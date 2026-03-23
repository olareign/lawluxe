// components/booking/SlotPicker.tsx
'use client'

import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import type { Slot } from '@/types'

interface Props {
  slots:          Slot[]
  selectedSlotId: string | null
  onSelect:       (slotId: string) => void
}

function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour   = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  return {
    day:  d.toLocaleDateString('en-NG', { weekday: 'short' }).toUpperCase(),
    date: d.getDate(),
    full: d.toLocaleDateString('en-NG', { weekday: 'long', month: 'long', day: 'numeric' }),
  }
}

export default function SlotPicker({ slots, selectedSlotId, onSelect }: Props) {
  const grouped = useMemo(() => {
    const map: Record<string, Slot[]> = {}
    slots.forEach((s) => {
      if (!map[s.date]) map[s.date] = []
      map[s.date].push(s)
    })
    return map
  }, [slots])

  const dates = Object.keys(grouped).sort()
  const [activeDate, setActiveDate] = useState<string>(dates[0] ?? '')

  if (dates.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="font-body text-sm text-gray-400">
          No available slots at the moment. Please check back soon or{' '}
          <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`} className="text-brand-navy underline" target="_blank" rel="noopener noreferrer">
            contact us on WhatsApp
          </a>.
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* Date tabs */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-white to-transparent" />
        <div className="absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-white to-transparent" />
        <div className="overflow-x-auto scrollbar-none -mx-4 px-4">
          <div className="flex gap-2 border-b border-gray-200">
            {dates.map((dateStr) => {
              const { day, date } = formatDate(dateStr)
              const isActive      = activeDate === dateStr
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setActiveDate(dateStr)}
                  className={cn(
                    'flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-xl border cursor-pointer transition-all duration-150 min-w-[64px]',
                    isActive
                      ? 'border-brand-gold bg-brand-navy text-brand-cream'
                      : 'border-gray-200 hover:border-brand-gold text-brand-navy',
                  )}
                >
                  <span className="font-body text-xs uppercase tracking-widest text-current">{day}</span>
                  <span className="font-display text-xl font-medium text-current mt-0.5">{date}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Time slots */}
      {activeDate && grouped[activeDate] && (
        <div>
          <p className="font-body text-xs text-gray-400 mb-3">
            Available times for {formatDate(activeDate).full}
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {grouped[activeDate].map((slot) => (
              <button
                key={slot.id}
                type="button"
                onClick={() => onSelect(slot.id)}
                className={cn(
                  'px-3 py-2.5 rounded-md border text-center font-body text-sm transition-all duration-150',
                  selectedSlotId === slot.id
                    ? 'border-brand-gold bg-brand-gold/10 text-brand-navy font-medium'
                    : 'border-gray-200 text-gray-500 hover:border-brand-gold hover:text-brand-navy cursor-pointer',
                )}
              >
                {formatTime(slot.start_time)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
