// app/admin/(dashboard)/gallery/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Eye, Loader2 } from 'lucide-react'
import Image from 'next/image'
import DataTable from '@/components/admin/DataTable'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import ImageUploader from '@/components/admin/ImageUploader'
import type { GalleryImage } from '@/types'

export default function AdminGalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // New image form state
  const [newUrls, setNewUrls] = useState<string[]>([])
  const [caption, setCaption] = useState('')

  const fetchImages = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/gallery')
      const data = await res.json()
      setImages(data)
    } catch (err) {
      console.error('Failed to fetch gallery:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchImages()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newUrls.length === 0) return

    setIsSubmitting(true)
    try {
      // Create multiple entries if multiple images uploaded
      const promises = newUrls.map(url => 
        fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cloudinary_url: url,
            caption: caption.trim() || null,
            is_visible: true,
            display_order: 0
          })
        })
      )

      await Promise.all(promises)
      fetchImages()
      setIsModalOpen(false)
      setNewUrls([])
      setCaption('')
    } catch (err) {
      console.error('Create failed:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this image from gallery?')) return
    try {
      const res = await fetch(`/api/gallery/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setImages(images.filter((img) => img.id !== id))
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const columns = [
    {
      key: 'image',
      header: 'Preview',
      render: (img: GalleryImage) => (
        <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-100 shadow-sm">
          <Image
            src={img.cloudinary_url}
            alt={img.caption || 'Gallery image'}
            fill
            className="object-cover"
          />
        </div>
      )
    },
    {
      key: 'caption',
      header: 'Caption',
      sortable: true,
      render: (img: GalleryImage) => (
        <span className={img.caption ? 'text-brand-navy' : 'text-gray-400 italic'}>
          {img.caption || 'No caption'}
        </span>
      )
    },
    {
      key: 'created_at',
      header: 'Added',
      sortable: true,
      render: (img: GalleryImage) => (
        <span className="text-gray-500 text-xs">
          {new Date(img.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (img: GalleryImage) => (
        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <a 
            href={img.cloudinary_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-brand-navy transition-all"
          >
            <Eye className="w-4 h-4" />
          </a>
          <button 
            onClick={() => handleDelete(img.id)}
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
          <h1 className="font-display text-2xl font-medium text-brand-navy">Gallery</h1>
          <p className="font-body text-sm text-gray-500">Manage your visual showcase art.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add to Gallery
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={images}
        isLoading={isLoading}
        searchKey="caption"
        searchPlaceholder="Filter by caption..."
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add to Gallery"
        maxWidth="xl"
      >
        <form onSubmit={handleCreate} className="space-y-6">
          <ImageUploader
            value={newUrls}
            onChange={setNewUrls}
            maxImages={10}
            label="Upload Images"
          />

          <Input
            label="Caption (applied to all uploaded)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="e.g. Signature Luxury Pedicure"
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={isSubmitting || newUrls.length === 0}
              className="min-w-[140px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Uploading...
                </>
              ) : (
                'Save to Gallery'
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
