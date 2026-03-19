// app/admin/layout.tsx
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Minimal topbar — full sidebar built in Phase 4 */}
      <header className="h-16 bg-brand-navy flex items-center px-6">
        <span className="font-display text-lg font-semibold text-brand-cream">
          Lawluxe Nails — Admin
        </span>
      </header>
      <main className="p-6 lg:p-8">
        {children}
      </main>
    </div>
  )
}
