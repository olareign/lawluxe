// app/admin/products/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/ui/Modal'
import ProductForm from '@/components/admin/ProductForm'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/types'
import Image from 'next/image'

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchProducts = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/products')
      const data = await res.json()
      setProducts(data)
    } catch (err) {
      console.error('Failed to fetch products:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleCreate = () => {
    setEditingProduct(undefined)
    setIsModalOpen(true)
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id))
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const handleSubmit = async (data: Partial<Product>) => {
    setIsSubmitting(true)
    try {
      const url = editingProduct 
        ? `/api/products/${editingProduct.id}` 
        : '/api/products'
      const method = editingProduct ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      if (res.ok) {
        setIsModalOpen(false)
        fetchProducts()
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to save product')
      }
    } catch (err) {
      console.error('Save failed:', err)
      alert('Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  const columns = [
    {
      key: 'image',
      header: 'Image',
      render: (p: Product) => (
        <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-gray-100">
          <Image
            src={p.images[0] || '/placeholder.png'}
            alt={p.name}
            fill
            className="object-cover"
          />
        </div>
      )
    },
    {
      key: 'name',
      header: 'Product',
      sortable: true,
      render: (p: Product) => (
        <div className="max-w-[200px]">
          <p className="font-medium text-brand-navy truncate">{p.name}</p>
          <p className="text-xs text-gray-400 truncate">{p.slug}</p>
        </div>
      )
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      render: (p: Product) => <Badge variant={p.category}>{p.category}</Badge>
    },
    {
      key: 'base_price',
      header: 'Price',
      sortable: true,
      render: (p: Product) => <span className="font-medium">{formatPrice(p.base_price)}</span>
    },
    {
      key: 'status',
      header: 'Status',
      render: (p: Product) => (
        <div className="flex flex-col gap-1">
          {p.is_available ? (
            <Badge variant="success" className="w-fit py-0.5 px-2 text-[10px]">Available</Badge>
          ) : (
            <Badge variant="error" className="w-fit py-0.5 px-2 text-[10px]">Hidden</Badge>
          )}
          {p.is_featured && (
            <Badge variant="custom" className="w-fit py-0.5 px-2 text-[10px]">Featured</Badge>
          )}
        </div>
      )
    },
    {
      key: 'actions',
      header: '',
      render: (p: Product) => (
        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <a 
            href={`/shop/${p.slug}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-brand-navy transition-all"
            title="View in Shop"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
          <button 
            onClick={() => handleEdit(p)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-brand-navy transition-all"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleDelete(p.id)}
            className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-status-error transition-all"
            title="Delete"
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
          <h1 className="font-display text-2xl font-medium text-brand-navy">Products</h1>
          <p className="font-body text-sm text-gray-500">Manage your shop inventory and custom sets.</p>
        </div>
        <Button onClick={handleCreate} className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={products}
        isLoading={isLoading}
        searchKey="name"
        searchPlaceholder="Search products..."
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        maxWidth="2xl"
      >
        <ProductForm
          initialData={editingProduct}
          onSubmit={handleSubmit}
          isLoading={isSubmitting}
        />
      </Modal>
    </div>
  )
}
