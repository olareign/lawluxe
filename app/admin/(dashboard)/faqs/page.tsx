// app/admin/faqs/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react'
import DataTable from '@/components/admin/DataTable'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import type { FAQ } from '@/types'

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Form state
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [category, setCategory] = useState('general')

  const fetchFaqs = async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/faqs')
      const data = await res.json()
      setFaqs(data)
    } catch (err) {
      console.error('Failed to fetch FAQs:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchFaqs()
  }, [])

  const handleOpenModal = (f?: FAQ) => {
    if (f) {
      setEditingFaq(f)
      setQuestion(f.question)
      setAnswer(f.answer)
      setCategory(f.category)
    } else {
      setEditingFaq(null)
      setQuestion('')
      setAnswer('')
      setCategory('general')
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question || !answer) return

    setIsSubmitting(true)
    try {
      const payload = {
        question: question.trim(),
        answer: answer.trim(),
        category: category.trim(),
        is_visible: true,
        display_order: 0
      }

      const url = editingFaq ? `/api/faqs/${editingFaq.id}` : '/api/faqs'
      const method = editingFaq ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        fetchFaqs()
        setIsModalOpen(false)
      }
    } catch (err) {
      console.error('Save failed:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this FAQ?')) return
    try {
      const res = await fetch(`/api/faqs/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setFaqs(faqs.filter((f) => f.id !== id))
      }
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  const toggleVisibility = async (f: FAQ) => {
    try {
      const res = await fetch(`/api/faqs/${f.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_visible: !f.is_visible })
      })
      if (res.ok) {
        setFaqs(faqs.map((item) => item.id === f.id ? { ...item, is_visible: !item.is_visible } : item))
      }
    } catch (err) {
      console.error('Toggle failed:', err)
    }
  }

  const columns = [
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      render: (f: FAQ) => <Badge variant="info">{f.category}</Badge>
    },
    {
      key: 'question',
      header: 'Question',
      sortable: true,
      render: (f: FAQ) => <span className="font-medium text-brand-navy line-clamp-1">{f.question}</span>
    },
    {
      key: 'is_visible',
      header: 'Status',
      render: (f: FAQ) => (
        <button onClick={() => toggleVisibility(f)}>
          {f.is_visible ? (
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
      render: (f: FAQ) => (
        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => handleOpenModal(f)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-brand-navy transition-all"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleDelete(f.id)}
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
          <h1 className="font-display text-2xl font-medium text-brand-navy">FAQs</h1>
          <p className="font-body text-sm text-gray-500">Manage frequently asked questions.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-2" />
          Add FAQ
        </Button>
      </div>

      <div className="overflow-x-auto">
        <DataTable
          columns={columns}
          data={faqs}
          isLoading={isLoading}
          searchKey="question"
          searchPlaceholder="Search by question..."
          tableClassName="min-w-[640px]"
        />
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingFaq ? 'Edit FAQ' : 'Add FAQ'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            placeholder="e.g. general, booking, products"
          />

          <Input
            label="Question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
            placeholder="What do customers ask?"
          />

          <div>
            <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">Answer</label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              required
              rows={5}
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy focus:outline-none focus:border-brand-gold focus:shadow-gold-glow transition-all resize-none"
              placeholder="The detailed answer..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[140px]"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : editingFaq ? 'Update' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
