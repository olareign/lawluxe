// app/admin/specialists/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, User as UserIcon, Loader2 } from 'lucide-react'
import Image from 'next/image'
import DataTable from '@/components/admin/DataTable'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import ImageUploader from '@/components/admin/ImageUploader'
import type { Specialist } from '@/types'

export default function AdminSpecialistsPage() {
  const [specialists, setSpecialists] = useState<Specialist[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSpecialist, setEditingSpecialist] = useState<Specialist | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Form state
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrls, setAvatarUrls] = useState<string[]>([])

  const fetchSpecialists = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/specialists')
      const data = await res.json()
      setSpecialists(data)
    } catch (err) {
      console.error('Failed to fetch specialists:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSpecialists()
  }, [])

  const handleOpenModal = (s?: Specialist) => {
    if (s) {
      setEditingSpecialist(s)
      setName(s.name)
      setRole(s.role)
      setBio(s.bio || '')
      setAvatarUrls(s.avatar_url ? [s.avatar_url] : [])
    } else {
      setEditingSpecialist(null)
      setName('')
      setRole('')
      setBio('')
      setAvatarUrls([])
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !role) return

    setIsSubmitting(true)
    try {
      const payload = {
        name: name.trim(),
        role: role.trim(),
        bio: bio.trim() || null,
        avatar_url: avatarUrls[0] || null,
        is_active: true,
        display_order: 0
      }

      const url = editingSpecialist ? `/api/specialists/${editingSpecialist.id}` : '/api/specialists'
      const method = editingSpecialist ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        fetchSpecialists()
        setIsModalOpen(false)
      }
    } catch (err) {
      console.error('Save failed:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this specialist?')) return
    try {
      const res = await fetch(`/api/specialists/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setSpecialists(specialists.filter((s) => s.id !== id))
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const columns = [
    {
      key: 'avatar',
      header: 'Specialist',
      render: (s: Specialist) => (
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-gray-100 bg-gray-50 flex-shrink-0">
            {s.avatar_url ? (
              <Image src={s.avatar_url} alt={s.name} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <UserIcon className="w-5 h-5" />
              </div>
            )}
          </div>
          <div>
            <p className="font-medium text-brand-navy">{s.name}</p>
            <p className="text-xs text-gray-400">{s.role}</p>
          </div>
        </div>
      )
    },
    {
      key: 'bio',
      header: 'Bio',
      render: (s: Specialist) => (
        <p className="text-xs text-gray-500 line-clamp-2 max-w-xs">{s.bio || '—'}</p>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (s: Specialist) => (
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
          <h1 className="font-display text-2xl font-medium text-brand-navy">Specialists</h1>
          <p className="font-body text-sm text-gray-500">Manage your team members and roles.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Specialist
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={specialists}
        isLoading={isLoading}
        searchKey="name"
        searchPlaceholder="Search by name..."
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSpecialist ? 'Edit Specialist' : 'Add Specialist'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <ImageUploader
            value={avatarUrls}
            onChange={setAvatarUrls}
            maxImages={1}
            label="Specialist Photo"
            folder="lawluxe/specialists"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Jane Doe"
            />
            <Input
              label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              placeholder="e.g. Lead Nail Artist"
            />
          </div>

          <div>
            <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy focus:outline-none focus:border-brand-gold focus:shadow-gold-glow transition-all resize-none"
              placeholder="A short bio about the specialist..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[140px]"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : editingSpecialist ? 'Update Specialist' : 'Add Specialist'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
