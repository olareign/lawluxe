// components/admin/ConfirmDialog.tsx
'use client'

interface Props {
  message:   string
  onConfirm: () => void
  onCancel:  () => void
  loading?:  boolean
}

export default function ConfirmDialog({ message, onConfirm, onCancel, loading }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-md w-full max-w-sm p-6">
        <p className="font-body text-sm text-brand-navy mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-md font-body text-sm font-medium text-gray-500 border border-gray-200 hover:bg-gray-50 transition-colors duration-150"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded-md font-body text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-colors duration-150 disabled:opacity-40"
          >
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
