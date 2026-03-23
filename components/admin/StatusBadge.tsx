// components/admin/StatusBadge.tsx
import { cn } from '@/lib/utils'

type Status = 'pending' | 'confirmed' | 'completed' | 'cancelled'

const styles: Record<Status, string> = {
  pending:   'bg-yellow-50 text-yellow-700 border border-yellow-200',
  confirmed: 'bg-blue-50   text-blue-700   border border-blue-200',
  completed: 'bg-green-50  text-green-700  border border-green-200',
  cancelled: 'bg-red-50    text-red-700    border border-red-200',
}

export default function StatusBadge({ status }: { status: string }) {
  const s = (status ?? 'pending') as Status
  return (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize',
      styles[s] ?? styles.pending,
    )}>
      {s}
    </span>
  )
}
