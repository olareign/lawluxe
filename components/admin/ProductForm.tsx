// components/admin/ProductForm.tsx
'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Loader2 } from 'lucide-react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import ImageUploader from './ImageUploader'
import type { Product } from '@/types'

const productSchema = z.object({
  name: z.string().min(3, 'Name is required'),
  slug: z.string().min(3, 'Slug is required'),
  description: z.string().optional(),
  category: z.enum(['press-on', 'kit', 'custom', 'service']),
  base_price: z.number().min(0, 'Price must be positive'),
  is_available: z.boolean(),
  is_featured: z.boolean(),
})

type ProductFormValues = z.infer<typeof productSchema>

interface ProductFormProps {
  initialData?: Product
  onSubmit: (data: Partial<Product> & { images: string[] }) => Promise<void>
  isLoading?: boolean
}

export default function ProductForm({
  initialData,
  onSubmit,
  isLoading
}: ProductFormProps) {
  const [images, setImages] = useState<string[]>(initialData?.images || [])

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      slug: initialData.slug,
      description: initialData.description || '',
      category: initialData.category,
      base_price: Number(initialData.base_price),
      is_available: initialData.is_available,
      is_featured: initialData.is_featured,
    } : {
      is_available: true,
      is_featured: false,
      base_price: 0,
      category: 'press-on'
    }
  })

  const onFormSubmit = async (values: ProductFormValues) => {
    if (images.length === 0) {
      alert('Please upload at least one image')
      return
    }
    await onSubmit({ ...values, images })
  }

  const name = watch('name')
  
  // Auto-generate slug from name if creating new
  const generateSlug = () => {
    if (!initialData && name) {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
      setValue('slug', slug)
    }
  }

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Input
            label="Product Name"
            {...register('name')}
            error={errors.name?.message}
            onBlur={generateSlug}
            required
          />
          
          <Input
            label="Slug"
            {...register('slug')}
            error={errors.slug?.message}
            required
          />

          <div>
            <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">
              Category
            </label>
            <select
              {...register('category')}
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy focus:outline-none focus:border-brand-gold focus:shadow-gold-glow transition-all"
            >
              <option value="press-on">Press-On Nails</option>
              <option value="kit">Nail Kits</option>
              <option value="custom">Custom Designs</option>
              <option value="service">Service</option>
            </select>
          </div>

          <Input
            label="Base Price (₦)"
            type="number"
            {...register('base_price', { valueAsNumber: true })}
            error={errors.base_price?.message}
            required
          />
        </div>

        <div className="space-y-4">
          <div>
            <label className="block font-body text-sm font-medium text-brand-navy mb-1.5">
              Description
            </label>
            <textarea
              {...register('description')}
              rows={5}
              className="w-full px-4 py-3 rounded-md bg-white border border-gray-200 font-body text-sm text-brand-navy focus:outline-none focus:border-brand-gold focus:shadow-gold-glow transition-all resize-none"
              placeholder="Product details..."
            />
          </div>

          <div className="flex items-center gap-8 py-2">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                {...register('is_available')}
                className="w-4 h-4 rounded border-gray-300 text-brand-gold focus:ring-brand-gold"
              />
              <span className="font-body text-sm text-brand-navy group-hover:text-brand-gold transition-colors">Available</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                {...register('is_featured')}
                className="w-4 h-4 rounded border-gray-300 text-brand-gold focus:ring-brand-gold"
              />
              <span className="font-body text-sm text-brand-navy group-hover:text-brand-gold transition-colors">Featured</span>
            </label>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-6">
        <ImageUploader
          value={images}
          onChange={setImages}
          maxImages={5}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
        <Button
          type="submit"
          disabled={isLoading}
          className="min-w-[140px]"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Saving...
            </>
          ) : (
            initialData ? 'Update Product' : 'Create Product'
          )}
        </Button>
      </div>
    </form>
  )
}
