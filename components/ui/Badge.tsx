// components/ui/Badge.tsx
import { cn } from '@/lib/utils'

type BadgeVariant = 'press-on' | 'service' | 'custom' | 'kit'

const badgeVariants: Record<BadgeVariant, string> = {
  'press-on': 'bg-brand-cream text-brand-navy border border-gray-200',
  'service':  'bg-brand-navy text-brand-cream',
  'custom':   'bg-brand-gold/10 text-brand-gold-dark border border-brand-gold/30',
  'kit':      'bg-gray-100 text-gray-600',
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
