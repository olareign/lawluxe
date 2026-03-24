// components/admin/DataTable.tsx
'use client'

import { useState } from 'react'
import { ChevronUp, ChevronDown, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Column<T> {
  key: keyof T | string
  header: string
  render?: (item: T) => React.ReactNode
  sortable?: boolean
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  isLoading?: boolean
  searchPlaceholder?: string
  searchKey?: keyof T
  tableClassName?: string
  emptyState?: React.ReactNode
}

export default function DataTable<T extends { id: string | number }>({
  columns,
  data,
  isLoading,
  searchPlaceholder = 'Search...',
  searchKey,
  tableClassName,
  emptyState
}: DataTableProps<T>) {
  const [searchQuery, setSearchKey] = useState('')
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null)

  const filteredData = data.filter((item) => {
    if (!searchQuery || !searchKey) return true
    const value = item[searchKey]
    if (typeof value === 'string') {
      return value.toLowerCase().includes(searchQuery.toLowerCase())
    }
    return true
  })

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortConfig) return 0
    const { key, direction } = sortConfig
    const aValue = (a as Record<string, unknown>)[key]
    const bValue = (b as Record<string, unknown>)[key]

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return direction === 'asc' ? aValue - bValue : bValue - aValue
    }
    
    if (String(aValue) < String(bValue)) return direction === 'asc' ? -1 : 1
    if (String(aValue) > String(bValue)) return direction === 'asc' ? 1 : -1
    return 0
  })

  const handleSort = (key: string) => {
    setSortConfig((prev) => {
      if (prev?.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
      }
      return { key, direction: 'asc' }
    })
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Table Header / Search */}
      {(searchKey) && (
        <div className="p-4 border-b border-gray-100 bg-gray-50/30">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchKey(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 font-body text-sm focus:outline-none focus:border-brand-gold focus:shadow-gold-glow transition-all"
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className={cn("w-full text-left border-collapse", tableClassName)}>
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr>
              {columns.map((col) => (
                <th 
                  key={col.key as string}
                  className={cn(
                    "px-6 py-4 font-body text-xs font-semibold text-gray-500 uppercase tracking-wider",
                    col.sortable && "cursor-pointer hover:text-brand-navy transition-colors"
                  )}
                  onClick={() => col.sortable && handleSort(col.key as string)}
                >
                  <div className="flex items-center gap-2">
                    {col.header}
                    {col.sortable && sortConfig?.key === col.key && (
                      sortConfig.direction === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {columns.map((col) => (
                    <td key={col.key as string} className="px-6 py-4">
                      <div className="h-4 bg-gray-100 rounded w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : sortedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-400 font-body text-sm">
                  {emptyState ? emptyState : 'No data found'}
                </td>
              </tr>
            ) : (
              sortedData.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                  {columns.map((col) => (
                    <td key={col.key as string} className="px-6 py-4 font-body text-sm text-brand-navy">
                      {col.render ? col.render(item) : (item[col.key as keyof T] as React.ReactNode)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
