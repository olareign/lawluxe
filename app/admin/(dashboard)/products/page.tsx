// app/admin/(dashboard)/products/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import Image from 'next/image'
import ImageUploader from '@/components/admin/ImageUploader'
import ConfirmDialog from '@/components/admin/ConfirmDialog'
import StatusBadge   from '@/components/admin/StatusBadge'
import { generateSlug, formatPrice } from '@/lib/utils'
import type { Product } from '@/types'

const CATEGORIES = ['press-on', 'kit', 'custom', 'service']

const emptyForm = { name: '', slug: '', category: 'press-on', base_price: 0, description: '', images: [] as string[], is_available: true, is_featured: false }

export default function AdminProductsPage() {
  const [products, setProducts]   = useState<Product[]>([])
  const [loading,  setLoading]    = useState(true)
  const [showForm, setShowForm]   = useState(false)
  const [editing,  setEditing]    = useState<Product | null>(null)
  const [form,     setForm]       = useState(emptyForm)
  const [saving,   setSaving]     = useState(false)
  const [deleting, setDeleting]   = useState<string | null>(null)
  const [error,    setError]      = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch('/api/products')
    const data = await res.json()
    setProducts(Array.isArray(data) ? data : [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    setShowForm(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({ name: p.name, slug: p.slug, category: p.category, base_price: p.base_price, description: p.description ?? '', images: p.images ?? [], is_available: p.is_available, is_featured: p.is_featured })
    setError('')
    setShowForm(true)
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('Name is required.'); return }
    setSaving(true)
    setError('')
    try {
      const slug    = form.slug || generateSlug(form.name)
      const payload = { ...form, slug }
      const method  = editing ? 'PATCH' : 'POST'
      const url     = editing ? `/api/products/${editing.id}` : '/api/products'
      const res     = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Save failed.'); return }
      setShowForm(false)
      await load()
    } catch { setError('Something went wrong.') }
    finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    setDeleting(id)
    await fetch(`/api/products/${id}`, { method: 'DELETE' })
    setDeleting(null)
    await load()
  }

  const inputClass = "w-full px-3 py-2.5 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy focus:outline-none focus:border-brand-gold focus:shadow-gold-glow"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium text-brand-navy">Products</h1>
          <p className="font-body text-sm text-gray-500 mt-0.5">{products.length} product{products.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Image', 'Name', 'Category', 'Price', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 font-body text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center font-body text-sm text-gray-400">Loading…</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center font-body text-sm text-gray-400">No products yet. Add your first product.</td></tr>
              ) : products.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50 transition-colors duration-150 group">
                  <td className="px-4 py-3">
                    <div className="relative w-10 h-10 rounded-md overflow-hidden bg-gray-100 flex-shrink-0">
                      {p.images?.[0] ? (
                        <Image src={p.images[0]} alt={p.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg">💅</div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-body text-sm font-medium text-brand-navy">{p.name}</p>
                    <p className="font-body text-xs text-gray-400">{p.slug}</p>
                  </td>
                  <td className="px-4 py-3 font-body text-sm text-gray-500 capitalize">{p.category}</td>
                  <td className="px-4 py-3 font-body text-sm text-brand-navy">{formatPrice(p.base_price)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.is_available ? 'confirmed' : 'cancelled'} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded-md text-gray-400 hover:text-brand-navy hover:bg-gray-100 transition-colors duration-150" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => setDeleting(p.id)} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form drawer */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setShowForm(false)} />
          <div className="w-full sm:max-w-lg bg-white h-full overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <h2 className="font-display text-lg font-medium text-brand-navy">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-md text-gray-400 hover:text-brand-navy"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: generateSlug(e.target.value) })} className={inputClass} placeholder="Classic Press-On Set" />
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Slug</label>
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputClass} placeholder="auto-generated" />
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
                  {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Base Price (₦) *</label>
                <input type="number" min={0} value={form.base_price} onChange={(e) => setForm({ ...form, base_price: Number(e.target.value) })} className={inputClass} />
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={`${inputClass} resize-none`} />
              </div>
              <ImageUploader
                label="Product Images"
                value={form.images}
                onChange={(urls) => setForm({ ...form, images: urls })}
                maxImages={5}
                folder="lawluxe/products"
              />
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} className="rounded border-gray-300 text-brand-navy" />
                  <span className="font-body text-sm text-brand-navy group-hover:text-brand-gold transition-colors">Available</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="rounded border-gray-300 text-brand-navy" />
                  <span className="font-body text-sm text-brand-navy group-hover:text-brand-gold transition-colors">Featured on homepage</span>
                </label>
              </div>
              {error && <p className="font-body text-xs text-status-error" role="alert">{error}</p>}
              <button onClick={handleSave} disabled={saving} className="w-full inline-flex items-center justify-center px-6 py-3 rounded-md bg-brand-navy text-brand-cream font-body text-sm font-medium hover:bg-brand-navy-light transition-colors duration-150 disabled:opacity-40">
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          message="Are you sure you want to delete this product?"
          onConfirm={() => handleDelete(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  )
}
