// components/ui/AuthAlert.tsx
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react'

type AlertType = 'error' | 'success' | 'info' | 'warning'

const styles: Record<AlertType, { bg: string; border: string; text: string; Icon: typeof AlertCircle }> = {
  error:   { bg: 'bg-red-50',    border: 'border-red-200',    text: 'text-red-700',    Icon: XCircle      },
  success: { bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-700',  Icon: CheckCircle  },
  info:    { bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-700',   Icon: Info         },
  warning: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', Icon: AlertCircle  },
}

interface AuthAlertProps {
  type:       AlertType
  message:    string
  className?: string
}

export default function AuthAlert({ type, message, className }: AuthAlertProps) {
  const { bg, border, text, Icon } = styles[type]

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 px-4 py-3 rounded-lg border',
        bg, border, className,
      )}
    >
      <Icon className={cn('w-4 h-4 mt-0.5 flex-shrink-0', text)} aria-hidden="true" />
      <p className={cn('font-body text-sm', text)}>{message}</p>
    </div>
  )
}
