// components/admin/OrderStatusBadge.tsx
import Badge from '@/components/ui/Badge'
import type { Order } from '@/types'

export default function OrderStatusBadge({ status }: { status: Order['status'] }) {
  return (
    <Badge variant={status}>
      {status}
    </Badge>
  )
}
