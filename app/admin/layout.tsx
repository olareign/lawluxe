import { AdminProviders } from '@/components/shared/AdminProviders'

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminProviders>{children}</AdminProviders>
}
