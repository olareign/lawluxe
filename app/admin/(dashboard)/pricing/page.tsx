// app/admin/pricing/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react'
import DataTable from '@/components/admin/DataTable'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import type { ServicePrice } from '@/types'

export default function AdminPricingPage() {
  const [prices, setPrices] = useState<ServicePrice[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPrice, setEditingPrice] = useState<ServicePrice | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Form state
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [price, setPrice] = useState<number>(0)
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState('')

  const fetchPrices = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/pricing')
      const data = await res.json()
      setPrices(data)
    } catch (err) {
      console.error('Failed to fetch pricing:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPrices()
  }, [])

  const handleOpenModal = (p?: ServicePrice) => {
    if (p) {
      setEditingPrice(p)
      setName(p.name)
      setCategory(p.category)
      setPrice(p.price)
      setDescription(p.description || '')
      setDuration(p.duration || '')
    } else {
      setEditingPrice(null)
      setName('')
      setCategory('')
      setPrice(0)
      setDescription('')
      setDuration('')
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !category || !price) return

    setIsSubmitting(true)
    try {
      const payload = {
        name: name.trim(),
        category: category.trim(),
        price: Number(price),
        description: description.trim() || null,
        duration: duration.trim() || null,
        is_visible: true,
        display_order: 0
      }

      const url = editingPrice ? `/api/pricing/${editingPrice.id}` : '/api/pricing'
      const method = editingPrice ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        fetchPrices()
        setIsModalOpen(false)
      }
    } catch (err) {
      console.error('Save failed:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this price item?')) return
    try {
      const res = await fetch(`/api/pricing/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setPrices(prices.filter((p) => p.id !== id))
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const columns = [
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      render: (p: ServicePrice) => <Badge variant="info">{p.category}</Badge>
    },
    {
      key: 'name',
      header: 'Service Item',
      sortable: true,
      render: (p: ServicePrice) => (
        <div>
          <p className="font-medium text-brand-navy">{p.name}</p>
          <p className="text-xs text-gray-400 italic">{p.duration || 'Flexible'}</p>
        </div>
      )
    },
    {
      key: 'price',
      header: 'Price',
      sortable: true,
      render: (p: ServicePrice) => <span className="font-medium">{formatPrice(p.price)}</span>
    },
    {
      key: 'actions',
      header: '',
      render: (p: ServicePrice) => (
        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => handleOpenModal(p)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-brand-navy transition-all"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleDelete(p.id)}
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
          <h1 className="font-display text-2xl font-medium text-brand-navy">Pricing Guide</h1>
          <p className="font-body text-sm text-gray-500">Manage detailed pricing for all services.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Price Item
        </Button>
      </div>

      <div className="overflow-x-auto">
        <DataTable
          columns={columns}
          data={prices}
          isLoading={isLoading}
          searchKey="name"
          searchPlaceholder="Search service item..."
          tableClassName="min-w-[640px]"
        />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPrice ? 'Edit Price Item' : 'Add Price Item'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Service Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Basic Gel Manicure"
            />
            <Input
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              placeholder="e.g. Manicures"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Price (₦)"
              type="number"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              required
              placeholder="0.00"
            />
            <Input
              label="Duration (optional)"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 45 mins"
            />
          </div>

          <div>
            <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy focus:outline-none focus:border-brand-gold focus:shadow-gold-glow transition-all resize-none"
              placeholder="What's included in this price..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[140px]"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : editingPrice ? 'Update' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
