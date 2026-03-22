// app/admin/location/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { MapPin, Clock, Phone, Loader2, Save } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import type { LocationSettings, OpeningHour } from '@/types'

export default function AdminLocationPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState({
    business_name: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    country: '',
    phone: '',
    whatsapp: '',
    email: '',
    google_maps_embed_url: '',
    opening_hours: [] as OpeningHour[]
  })

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/location')
        const data = await res.json()
        setFormData({
          business_name: data.business_name || '',
          address_line1: data.address_line1 || '',
          address_line2: data.address_line2 || '',
          city: data.city || '',
          state: data.state || '',
          country: data.country || '',
          phone: data.phone || '',
          whatsapp: data.whatsapp || '',
          email: data.email || '',
          google_maps_embed_url: data.google_maps_embed_url || '',
          opening_hours: data.opening_hours || []
        })
      } catch (err) {
        console.error('Failed to fetch location:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchSettings()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const res = await fetch('/api/location', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        alert('Settings updated successfully!')
      }
    } catch (err) {
      console.error('Save failed:', err)
      alert('Failed to save settings')
    } finally {
      setIsSaving(false)
    }
  }

  const updateHour = (day: string, hours: string) => {
    setFormData(prev => ({
      ...prev,
      opening_hours: prev.opening_hours.map(h => h.day === day ? { ...h, hours } : h)
    }))
  }

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-brand-gold" /></div>

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-medium text-brand-navy">Location & Hours</h1>
        <p className="font-body text-sm text-gray-500">Update your business contact details and availability.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
          <h2 className="font-display text-lg font-medium text-brand-navy flex items-center gap-2">
            <MapPin className="w-5 h-5 text-brand-gold" />
            Address & Branding
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Business Name"
                value={formData.business_name}
                onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                required
              />
            </div>
            <Input
              label="Address Line 1"
              value={formData.address_line1}
              onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
              required
            />
            <Input
              label="Address Line 2 (Optional)"
              value={formData.address_line2}
              onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
            />
            <Input
              label="City"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              required
            />
            <Input
              label="State"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
          <h2 className="font-display text-lg font-medium text-brand-navy flex items-center gap-2">
            <Phone className="w-5 h-5 text-brand-gold" />
            Contact Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone Number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
            <Input
              label="WhatsApp Number (Format: 234...)"
              value={formData.whatsapp}
              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              required
            />
            <div className="sm:col-span-2">
              <Input
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Google Maps Embed URL"
                value={formData.google_maps_embed_url}
                onChange={(e) => setFormData({ ...formData, google_maps_embed_url: e.target.value })}
                placeholder="https://www.google.com/maps/embed?..."
              />
              <p className="mt-1.5 text-[10px] text-gray-400">Copy the &apos;src&apos; attribute from the Google Maps &apos;Embed a map&apos; iframe.</p>
            </div>
          </div>
        </div>

        {/* Opening Hours */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
          <h2 className="font-display text-lg font-medium text-brand-navy flex items-center gap-2">
            <Clock className="w-5 h-5 text-brand-gold" />
            Opening Hours
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4">
            {formData.opening_hours.map((h) => (
              <div key={h.day} className="flex items-center justify-between gap-4 py-2 border-b border-gray-50 last:border-0">
                <span className="font-body text-sm font-medium text-brand-navy w-24">{h.day}</span>
                <input
                  type="text"
                  value={h.hours}
                  onChange={(e) => updateHour(h.day, e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold transition-all"
                  placeholder="e.g. 9:00am – 6:00pm or Closed"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={isSaving} className="min-w-[200px]">
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save All Changes
          </Button>
        </div>
      </form>
    </div>
  )
}
