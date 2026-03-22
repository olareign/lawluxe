// components/ui/Badge.tsx
import { cn } from '@/lib/utils'

type BadgeVariant = 
  | 'press-on' | 'service' | 'custom' | 'kit'
  | 'pending' | 'confirmed' | 'completed' | 'cancelled'
  | 'success' | 'error' | 'warning' | 'info'

const badgeVariants: Record<BadgeVariant, string> = {
  'press-on': 'bg-brand-cream text-brand-navy border border-gray-200',
  'service':  'bg-brand-navy text-brand-cream',
  'custom':   'bg-brand-gold/10 text-brand-gold-dark border border-brand-gold/30',
  'kit':      'bg-gray-100 text-gray-600',
  
  // Statuses
  'pending':   'bg-yellow-50 text-yellow-700 border border-yellow-200',
  'confirmed': 'bg-blue-50 text-blue-700 border border-blue-200',
  'completed': 'bg-green-50 text-green-700 border border-green-200',
  'cancelled': 'bg-red-50 text-red-700 border border-red-200',

  // Generic
  'success':   'bg-status-success/10 text-status-success border border-status-success/20',
  'error':     'bg-status-error/10 text-status-error border border-status-error/20',
  'warning':   'bg-status-warning/10 text-status-warning border border-status-warning/20',
  'info':      'bg-blue-50 text-blue-600 border border-blue-100',
}

interface BadgeProps {
  variant:    BadgeVariant
  children:   React.ReactNode
  className?: string
}

export default function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center px-3 py-1 rounded-full font-body text-xs font-medium tracking-wide uppercase',
      badgeVariants[variant],
      className,
    )}>
      {children}
    </span>
  )
}
