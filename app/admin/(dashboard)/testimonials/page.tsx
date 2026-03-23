// app/admin/testimonials/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Loader2, Quote } from 'lucide-react'
import Image from 'next/image'
import DataTable from '@/components/admin/DataTable'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import ImageUploader from '@/components/admin/ImageUploader'
import Badge from '@/components/ui/Badge'
import type { Testimonial } from '@/types'

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Form state
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [quote, setQuote] = useState('')
  const [avatarUrls, setAvatarUrls] = useState<string[]>([])

  const fetchTestimonials = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/testimonials')
      const data = await res.json()
      setTestimonials(data)
    } catch (err) {
      console.error('Failed to fetch testimonials:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTestimonials()
  }, [])

  const handleOpenModal = (t?: Testimonial) => {
    if (t) {
      setEditingTestimonial(t)
      setName(t.customer_name)
      setLocation(t.location || '')
      setQuote(t.quote)
      setAvatarUrls(t.avatar_url ? [t.avatar_url] : [])
    } else {
      setEditingTestimonial(null)
      setName('')
      setLocation('')
      setQuote('')
      setAvatarUrls([])
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !quote) return

    setIsSubmitting(true)
    try {
      const payload = {
        customer_name: name.trim(),
        location: location.trim() || null,
        quote: quote.trim(),
        avatar_url: avatarUrls[0] || null,
        is_visible: true,
        display_order: 0
      }

      const url = editingTestimonial ? `/api/testimonials/${editingTestimonial.id}` : '/api/testimonials'
      const method = editingTestimonial ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        fetchTestimonials()
        setIsModalOpen(false)
      }
    } catch (err) {
      console.error('Save failed:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return
    try {
      const res = await fetch(`/api/testimonials/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setTestimonials(testimonials.filter((t) => t.id !== id))
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const toggleVisibility = async (t: Testimonial) => {
    try {
      const res = await fetch(`/api/testimonials/${t.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_visible: !t.is_visible })
      })
      if (res.ok) {
        setTestimonials(testimonials.map((item) => item.id === t.id ? { ...item, is_visible: !item.is_visible } : item))
      }
    } catch (err) {
      console.error('Toggle failed:', err)
    }
  }

  const columns = [
    {
      key: 'customer',
      header: 'Customer',
      render: (t: Testimonial) => (
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-gray-100 bg-gray-50 flex-shrink-0">
            {t.avatar_url ? (
              <Image src={t.avatar_url} alt={t.customer_name} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <Quote className="w-4 h-4" />
              </div>
            )}
          </div>
          <div>
            <p className="font-medium text-brand-navy">{t.customer_name}</p>
            <p className="text-xs text-gray-400">{t.location || 'No location'}</p>
          </div>
        </div>
      )
    },
    {
      key: 'quote',
      header: 'Review',
      render: (t: Testimonial) => (
        <p className="text-xs text-gray-500 line-clamp-2 max-w-sm italic">&quot;{t.quote}&quot;</p>
      )
    },
    {
      key: 'is_visible',
      header: 'Status',
      render: (t: Testimonial) => (
        <button onClick={() => toggleVisibility(t)}>
          {t.is_visible ? (
            <Badge variant="success" className="cursor-pointer hover:opacity-80">Visible</Badge>
          ) : (
            <Badge variant="error" className="cursor-pointer hover:opacity-80">Hidden</Badge>
          )}
        </button>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (t: Testimonial) => (
        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => handleOpenModal(t)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-brand-navy transition-all"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleDelete(t.id)}
            className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-status-error transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">Testimonials</h1>
          <p className="font-body text-sm text-gray-500">Manage customer reviews shown on the site.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Testimonial
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-100">
        <DataTable
          columns={columns}
          data={testimonials}
          isLoading={isLoading}
          searchKey="customer_name"
          searchPlaceholder="Search by customer..."
          tableClassName="min-w-[720px]"
          emptyState={
            <div className="text-center py-12">
              <Quote className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-2 text-sm font-medium text-brand-navy">No testimonials found</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by adding a new testimonial.</p>
              <div className="mt-6">
                <Button onClick={() => handleOpenModal()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Testimonial
                </Button>
              </div>
            </div>
          }
        />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTestimonial ? 'Edit Testimonial' : 'Add Testimonial'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <ImageUploader
            value={avatarUrls}
            onChange={setAvatarUrls}
            maxImages={1}
            label="Customer Photo (Optional)"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Customer Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Blessing Adeyemi"
            />
            <Input
              label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Lagos, Nigeria"
            />
          </div>

          <div>
            <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Quote</label>
            <textarea
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              required
              rows={4}
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy focus:outline-none focus:border-brand-gold focus:shadow-gold-glow transition-all resize-none italic"
              placeholder="The customer's feedback..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[140px]"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : editingTestimonial ? 'Update' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
