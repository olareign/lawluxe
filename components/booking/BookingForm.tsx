// components/booking/BookingForm.tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import SlotPicker from './SlotPicker'
import { cn, formatPrice } from '@/lib/utils'
import type { Slot, ServicePrice } from '@/types'

const SERVICES = [
  { value: 'manicure',   label: 'Manicure'    },
  { value: 'pedicure',   label: 'Pedicure'    },
  { value: 'wig_revamp', label: 'Wig Revamp'  },
  { value: 'wigging',    label: 'Wigging'     },
]

interface Props {
  slots:          Slot[]
  customerName:   string
  customerEmail:  string
  initialService?: string
  servicePrices?:  ServicePrice[]
}

function formatTime(time: string) {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`
}

function formatDateLong(dateStr: string) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-NG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

/** Normalise a DB category string to a service enum value, e.g. "Wig Revamp" → "wig_revamp" */
function toServiceSlug(name: string) {
  return name.toLowerCase().replace(/\s+/g, '_')
}

export default function BookingForm({ slots, customerName, initialService, servicePrices = [] }: Props) {
  const router    = useRouter()
  const errorRef  = useRef<HTMLParagraphElement>(null)

  const [service,          setService]         = useState(initialService ?? '')
  const [selectedSubItems, setSelectedSubItems] = useState<Set<string>>(new Set())
  const [slotId,           setSlotId]           = useState<string | null>(null)
  const [name,             setName]             = useState(customerName)
  const [phone,            setPhone]            = useState('')
  const [notes,            setNotes]            = useState('')
  const [loading,          setLoading]          = useState(false)
  const [error,            setError]            = useState('')
  const [success,          setSuccess]          = useState('')

  useEffect(() => {
    if (error) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [error])

  const selectedSlot = slots.find((s) => s.id === slotId)

  // Sub-items for the currently selected service
  const subItems = servicePrices.filter(
    (p) => toServiceSlug(p.category) === service,
  )

  function toggleSubItem(id: string) {
    setSelectedSubItems((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function handleServiceChange(value: string) {
    setService(value)
    setSelectedSubItems(new Set()) // clear sub-item selections when service changes
  }

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault()
    setError('')

    if (!service)      { setError('Please select a service.');       return }
    if (!slotId)       { setError('Please select a time slot.');      return }
    if (!name.trim())  { setError('Please enter your name.');         return }
    if (!phone.trim()) { setError('Please enter your phone number.'); return }

    setLoading(true)
    try {
      // Build notes: selected sub-items first, then any user notes
      const selectedNames = subItems
        .filter((p) => selectedSubItems.has(p.id))
        .map((p) => p.name)

      const noteParts: string[] = []
      if (selectedNames.length > 0) {
        noteParts.push(`Selected treatments: ${selectedNames.join(', ')}`)
      }
      if (notes.trim()) noteParts.push(notes.trim())
      const finalNotes = noteParts.join('\n') || null

      const res  = await fetch('/api/bookings', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          service_type:   service,
          slot_id:        slotId,
          customer_name:  name.trim(),
          customer_phone: phone.trim(),
          notes:          finalNotes,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Booking failed. Please try again.')
        return
      }

      setSuccess(data.bookingReference)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"
  const labelClass = "block font-body text-sm font-medium text-brand-navy mb-1.5"

  // ── Success Screen ────────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 px-4">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <span className="text-3xl" aria-hidden="true">✓</span>
        </div>
        <h2 className="font-display text-3xl font-medium text-brand-navy mb-3">
          Booking Confirmed!
        </h2>
        <p className="font-body text-sm text-gray-500 mb-1">Your booking reference is:</p>
        <p className="font-display text-3xl font-semibold text-brand-gold mb-6">{success}</p>
        <p className="font-body text-sm text-gray-500 mb-8">
          We will contact you on WhatsApp to confirm your appointment details.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light"
          >
            Back to Home
          </button>
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#25D366] text-white font-body text-sm font-medium transition-all duration-150 hover:bg-[#1DA851]"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    )
  }

  // ── Booking Form ─────────────────────────────────────────────────────────────
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12 items-start">

        {/* Left — Form steps */}
        <div className="space-y-10">

          {/* Step 1 — Service */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 rounded-full bg-brand-navy text-brand-cream flex items-center justify-center flex-shrink-0">
                <span className="font-body text-xs font-medium">1</span>
              </div>
              <h2 className="font-display text-xl font-medium text-brand-navy">Choose Your Service</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICES.map((svc) => (
                <button
                  key={svc.value}
                  type="button"
                  onClick={() => handleServiceChange(svc.value)}
                  className={cn(
                    'p-4 rounded-xl border-2 text-left transition-all duration-150',
                    service === svc.value
                      ? 'border-brand-gold bg-brand-gold/5'
                      : 'border-gray-200 hover:border-brand-gold',
                  )}
                >
                  <p className="font-display text-base font-medium text-brand-navy">{svc.label}</p>
                </button>
              ))}
            </div>

            {/* Sub-items for the selected service — multi-selectable */}
            {service && subItems.length > 0 && (
              <div className="mt-4 bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                  <p className="font-body text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {SERVICES.find((s) => s.value === service)?.label} — Select Treatments
                  </p>
                  {selectedSubItems.size > 0 && (
                    <span className="font-body text-xs text-brand-gold font-medium">
                      {selectedSubItems.size} selected
                    </span>
                  )}
                </div>
                <div className="divide-y divide-gray-100">
                  {subItems.map((item) => {
                    const isSelected = selectedSubItems.has(item.id)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleSubItem(item.id)}
                        className={cn(
                          'w-full px-4 py-3 flex items-center gap-3 text-left transition-colors duration-150',
                          isSelected ? 'bg-brand-gold/5' : 'hover:bg-gray-50',
                        )}
                      >
                        {/* Checkbox indicator */}
                        <div className={cn(
                          'flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors duration-150',
                          isSelected
                            ? 'bg-brand-gold border-brand-gold'
                            : 'border-gray-300',
                        )}>
                          {isSelected && (
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" />
                            </svg>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            'font-body text-sm font-medium truncate',
                            isSelected ? 'text-brand-navy' : 'text-gray-700',
                          )}>
                            {item.name}
                          </p>
                          {item.description && (
                            <p className="font-body text-xs text-gray-400 mt-0.5 line-clamp-1">{item.description}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-3 flex-shrink-0">
                          {item.duration && (
                            <span className="font-body text-xs text-gray-400">{item.duration}</span>
                          )}
                          <span className={cn(
                            'font-display text-sm font-semibold',
                            isSelected ? 'text-brand-gold' : 'text-gray-600',
                          )}>
                            {formatPrice(item.price)}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Selected total */}
                {selectedSubItems.size > 0 && (
                  <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
                    <span className="font-body text-xs text-gray-500">Estimated total</span>
                    <span className="font-display text-base font-semibold text-brand-gold">
                      {formatPrice(
                        subItems
                          .filter((p) => selectedSubItems.has(p.id))
                          .reduce((sum, p) => sum + p.price, 0),
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Step 2 — Slot */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 rounded-full bg-brand-navy text-brand-cream flex items-center justify-center flex-shrink-0">
                <span className="font-body text-xs font-medium">2</span>
              </div>
              <h2 className="font-display text-xl font-medium text-brand-navy">Pick a Date &amp; Time</h2>
            </div>
            <SlotPicker slots={slots} selectedSlotId={slotId} onSelect={setSlotId} />
          </div>

          {/* Step 3 — Details */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-7 h-7 rounded-full bg-brand-navy text-brand-cream flex items-center justify-center flex-shrink-0">
                <span className="font-body text-xs font-medium">3</span>
              </div>
              <h2 className="font-display text-xl font-medium text-brand-navy">Your Details</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="bk-name" className={labelClass}>
                  Full Name <span className="text-status-error" aria-hidden="true">*</span>
                </label>
                <input id="bk-name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                  required aria-required="true" placeholder="Your full name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="bk-phone" className={labelClass}>
                  Phone Number <span className="text-status-error" aria-hidden="true">*</span>
                </label>
                <input id="bk-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                  required aria-required="true" placeholder="+234 800 000 0000" className={inputClass} />
                <p className="mt-1.5 font-body text-xs text-gray-400">Include your country code</p>
              </div>
              <div>
                <label htmlFor="bk-notes" className={labelClass}>
                  Notes <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <textarea id="bk-notes" value={notes} onChange={(e) => setNotes(e.target.value)}
                  rows={3} placeholder="Any special requests..." className={`${inputClass} resize-none`} />
              </div>
            </div>
          </div>

          {error && (
            <p ref={errorRef} className="font-body text-sm text-status-error bg-red-50 border border-red-100 rounded-lg px-4 py-3" role="alert">{error}</p>
          )}
        </div>

        {/* Mobile sticky CTA — only shows on small screens */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-20">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? 'Confirming…' : 'Confirm Booking'}
          </button>
        </div>

        {/* Right — Sticky summary */}
        <div className="hidden lg:block sticky top-24">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h3 className="font-display text-lg font-medium text-brand-navy mb-5">Booking Summary</h3>

            <div className="space-y-3 mb-6">
              {[
                { label: 'Service', value: service ? SERVICES.find((s) => s.value === service)?.label : '—' },
                { label: 'Date',    value: selectedSlot ? formatDateLong(selectedSlot.date) : '—' },
                { label: 'Time',    value: selectedSlot ? `${formatTime(selectedSlot.start_time)} – ${formatTime(selectedSlot.end_time)}` : '—' },
                { label: 'Name',    value: name || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-start justify-between gap-3">
                  <span className="font-body text-xs text-gray-400 uppercase tracking-wide flex-shrink-0">{label}</span>
                  <span className="font-body text-sm font-medium text-brand-navy text-right">{value}</span>
                </div>
              ))}

              {/* Selected sub-items */}
              {selectedSubItems.size > 0 && (
                <div className="pt-3 border-t border-gray-100">
                  <span className="font-body text-xs text-gray-400 uppercase tracking-wide block mb-2">Treatments</span>
                  <div className="space-y-1">
                    {subItems.filter((p) => selectedSubItems.has(p.id)).map((p) => (
                      <div key={p.id} className="flex items-center justify-between gap-2">
                        <span className="font-body text-xs text-brand-navy">{p.name}</span>
                        <span className="font-body text-xs font-medium text-brand-gold">{formatPrice(p.price)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-gray-100">
                    <span className="font-body text-xs text-gray-500">Est. total</span>
                    <span className="font-display text-sm font-semibold text-brand-gold">
                      {formatPrice(subItems.filter((p) => selectedSubItems.has(p.id)).reduce((s, p) => s + p.price, 0))}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium tracking-wide border border-brand-navy transition-all duration-150 hover:bg-brand-navy-light active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? 'Confirming…' : 'Confirm Booking'}
            </button>

            <p className="font-body text-xs text-gray-400 text-center mt-3">
              We&apos;ll confirm via WhatsApp after booking
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
