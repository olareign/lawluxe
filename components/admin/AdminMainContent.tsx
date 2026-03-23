// components/admin/AdminMainContent.tsx
'use client'

import { useSidebar } from './AdminSidebarContext'
import AdminTopbar    from './AdminTopbar'
import { cn }         from '@/lib/utils'

export default function AdminMainContent({
  children,
}: {
  children: React.ReactNode
}) {
  const { collapsed } = useSidebar()

  return (
    <div className={cn(
      'transition-all duration-200',
      'lg:pl-64',
      collapsed && 'lg:pl-16',
    )}>
      <AdminTopbar />
      <main className="p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  )
}
