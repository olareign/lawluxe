// components/admin/ImageUploader.tsx
'use client'

import { useState, useRef } from 'react'
import { Upload, X, Loader2 } from 'lucide-react'
import Image from 'next/image'

interface ImageUploaderProps {
  value: string[]
  onChange: (urls: string[]) => void
  maxImages?: number
  label?: string
  folder?: string
}

export default function ImageUploader({
  value = [],
  onChange,
  maxImages = 5,
  label = 'Upload Images',
  folder = 'lawluxe'
}: ImageUploaderProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    if (value.length + files.length > maxImages) {
      setError(`Maximum ${maxImages} images allowed`)
      return
    }

    setLoading(true)
    setError('')

    try {
      // Get signed upload params from our API
      const paramsRes = await fetch('/api/upload')
      if (!paramsRes.ok) throw new Error('Failed to get upload params')
      const { signature, timestamp, cloudName, apiKey } = await paramsRes.json()

      const uploadPromises = files.map(async (file) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('upload_preset', 'lawluxe_products')
        formData.append('signature', signature)
        formData.append('timestamp', String(timestamp))
        formData.append('api_key', apiKey)
        formData.append('folder', folder)

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          { method: 'POST', body: formData }
        )
        const data = await uploadRes.json()
        if (!uploadRes.ok) throw new Error(data.error?.message ?? 'Upload failed')
        return data.secure_url as string
      })

      const newUrls = await Promise.all(uploadPromises)
      onChange([...value, ...newUrls])
    } catch (err) {
      console.error('Upload error:', err)
      setError((err as Error).message ?? 'Upload failed')
    } finally {
      setLoading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const removeImage = (index: number) => {
    const newValue = [...value]
    newValue.splice(index, 1)
    onChange(newValue)
  }

  return (
    <div className="space-y-3">
      {label && (
        <label className="block font-body text-sm font-medium text-brand-navy">
          {label}
        </label>
      )}

      <div className="flex flex-wrap gap-4">
        {value.map((url, index) => (
          <div key={url + index} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-100 group">
            <Image
              src={url}
              alt={`Upload ${index + 1}`}
              fill
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => removeImage(index)}
              className="absolute top-1 right-1 p-1 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}

        {value.length < maxImages && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={loading}
            className="w-24 h-24 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 hover:border-brand-gold hover:bg-brand-cream/10 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-6 h-6 text-brand-gold animate-spin" />
            ) : (
              <>
                <Upload className="w-6 h-6 text-gray-400 mb-2" />
                <span className="text-[10px] text-gray-400 font-medium">Add Image</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        type="file"
        ref={inputRef}
        onChange={handleUpload}
        multiple={maxImages > 1}
        accept="image/*"
        className="hidden"
      />

      {error && (
        <p className="text-xs text-status-error font-medium">{error}</p>
      )}
    </div>
  )
}
