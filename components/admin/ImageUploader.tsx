// components/admin/ImageUploader.tsx
'use client'

import { useState, useRef } from 'react'
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface ImageUploaderProps {
  value: string[]
  onChange: (urls: string[]) => void
  maxImages?: number
  label?: string
}

export default function ImageUploader({
  value = [],
  onChange,
  maxImages = 5,
  label = 'Product Images'
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    try {
      const newUrls = [...value]

      for (let i = 0; i < files.length; i++) {
        if (newUrls.length >= maxImages) break

        const file = files[i]
        
        // 1. Get signed params from our API
        const res = await fetch('/api/upload')
        const { signature, timestamp, apiKey, cloudName } = await res.json()

        // 2. Upload directly to Cloudinary
        const formData = new FormData()
        formData.append('file', file)
        formData.append('signature', signature)
        formData.append('timestamp', timestamp.toString())
        formData.append('api_key', apiKey)
        formData.append('upload_preset', 'lawluxe_products')

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          { method: 'POST', body: formData }
        )
        const data = await uploadRes.json()

        if (data.secure_url) {
          newUrls.push(data.secure_url)
        }
      }

      onChange(newUrls)
    } catch (err) {
      console.error('Upload failed:', err)
      alert('Failed to upload image. Please check your connection and Cloudinary settings.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const removeImage = (urlToRemove: string) => {
    onChange(value.filter((url) => url !== urlToRemove))
  }

  return (
    <div className="space-y-3">
      <label className="block font-body text-sm font-medium text-brand-navy">
        {label} <span className="font-normal text-gray-400">({value.length}/{maxImages})</span>
      </label>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {/* Existing Images */}
        {value.map((url) => (
          <div key={url} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group">
            <Image
              src={url}
              alt="Uploaded image"
              fill
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => removeImage(url)}
              className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-white/80 text-brand-navy hover:bg-brand-navy hover:text-white transition-all opacity-0 group-hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        {/* Upload Button */}
        {value.length < maxImages && (
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "relative aspect-square rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-brand-gold hover:text-brand-gold hover:bg-brand-gold/5 transition-all",
              isUploading && "cursor-not-allowed opacity-60"
            )}
          >
            {isUploading ? (
              <Loader2 className="w-6 h-6 animate-spin text-brand-gold" />
            ) : (
              <>
                <Upload className="w-6 h-6" />
                <span className="font-body text-xs font-medium uppercase tracking-wider">Upload</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleUpload}
        multiple
        accept="image/*"
        className="hidden"
      />
      
      {value.length === 0 && !isUploading && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-gray-50 border border-gray-100 text-gray-400">
          <ImageIcon className="w-5 h-5" />
          <p className="font-body text-xs">No images uploaded yet. Minimum 1 recommended.</p>
        </div>
      )}
    </div>
  )
}
