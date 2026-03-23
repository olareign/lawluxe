// app/admin/services/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Scissors, Loader2 } from 'lucide-react'
import Image from 'next/image'
import DataTable from '@/components/admin/DataTable'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import ImageUploader from '@/components/admin/ImageUploader'
import Badge from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import type { Service } from '@/types'

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState('')
  const [price, setPrice] = useState<number>(0)
  const [imageUrls, setImageUrls] = useState<string[]>([])

  const fetchServices = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/services')
      const data = await res.json()
      setServices(data)
    } catch (err) {
      console.error('Failed to fetch services:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchServices()
  }, [])

  const handleOpenModal = (s?: Service) => {
    if (s) {
      setEditingService(s)
      setName(s.name)
      setDescription(s.description)
      setDuration(s.duration || '')
      setPrice(s.starting_price || 0)
      setImageUrls(s.image_url ? [s.image_url] : [])
    } else {
      setEditingService(null)
      setName('')
      setDescription('')
      setDuration('')
      setPrice(0)
      setImageUrls([])
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !description) return

    setIsSubmitting(true)
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        duration: duration.trim() || null,
        starting_price: price || null,
        image_url: imageUrls[0] || null,
        is_visible: true,
        display_order: 0,
        icon: 'scissors'
      }

      const url = editingService ? `/api/services/${editingService.id}` : '/api/services'
      const method = editingService ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        fetchServices()
        setIsModalOpen(false)
      }
    } catch (err) {
      console.error('Save failed:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this service?')) return
    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setServices(services.filter((s) => s.id !== id))
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const toggleVisibility = async (s: Service) => {
    try {
      const res = await fetch(`/api/services/${s.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_visible: !s.is_visible })
      })
      if (res.ok) {
        setServices(services.map((item) => item.id === s.id ? { ...item, is_visible: !item.is_visible } : item))
      }
    } catch (err) {
      console.error('Toggle failed:', err)
    }
  }

  const columns = [
    {
      key: 'image',
      header: 'Image',
      render: (s: Service) => (
        <div className="relative w-16 h-12 rounded-lg overflow-hidden border border-gray-100 bg-gray-50 flex-shrink-0">
          {s.image_url ? (
            <Image src={s.image_url} alt={s.name} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <Scissors className="w-5 h-5" />
            </div>
          )}
        </div>
      )
    },
    {
      key: 'name',
      header: 'Service',
      sortable: true,
      render: (s: Service) => (
        <div>
          <p className="font-medium text-brand-navy">{s.name}</p>
          <p className="text-xs text-gray-400">{s.duration || 'Flexible duration'}</p>
        </div>
      )
    },
    {
      key: 'starting_price',
      header: 'Starting Price',
      sortable: true,
      render: (s: Service) => (
        <span className="font-medium text-brand-gold">
          {s.starting_price ? formatPrice(s.starting_price) : 'Contact for Price'}
        </span>
      )
    },
    {
      key: 'is_visible',
      header: 'Status',
      render: (s: Service) => (
        <button onClick={() => toggleVisibility(s)}>
          {s.is_visible ? (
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
      render: (s: Service) => (
        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => handleOpenModal(s)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-brand-navy transition-all"
          >
            <Pencil className="w-4 h-4" />
          </button>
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">Services</h1>
          <p className="font-body text-sm text-gray-500">Manage your luxury service offerings.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Service
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={services}
        isLoading={isLoading}
        searchKey="name"
        searchPlaceholder="Search by service name..."
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingService ? 'Edit Service' : 'Add Service'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <ImageUploader
            value={imageUrls}
            onChange={setImageUrls}
            maxImages={1}
            label="Service Image"
            folder="lawluxe/services"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Service Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Classic Manicure"
            />
            <Input
              label="Starting Price (₦)"
              type="number"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              placeholder="0.00"
            />
          </div>

          <Input
            label="Duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g. 45 mins"
          />

          <div>
            <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy focus:outline-none focus:border-brand-gold focus:shadow-gold-glow transition-all resize-none"
              placeholder="A brief description of the service..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[140px]"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : editingService ? 'Update Service' : 'Add Service'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
