// app/admin/(dashboard)/layout.tsx
import { getServerSession }  from 'next-auth'
import { adminAuthOptions }   from '@/lib/auth-admin'
import { redirect }           from 'next/navigation'
import { SidebarProvider }    from '@/components/admin/AdminSidebarContext'
import AdminSidebar           from '@/components/admin/AdminSidebar'
import AdminMainContent       from '@/components/admin/AdminMainContent'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(adminAuthOptions)

  if (!session || session.user.role !== 'admin') {
    redirect('/admin/login')
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-gray-100">
        <AdminSidebar />
        <AdminMainContent>
          {children}
        </AdminMainContent>
      </div>
    </SidebarProvider>
  )
}
