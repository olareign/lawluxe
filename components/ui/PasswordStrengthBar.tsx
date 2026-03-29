// components/ui/PasswordStrengthBar.tsx
'use client'

import { validatePasswordStrength } from '@/lib/auth-errors'
import { cn } from '@/lib/utils'

interface Props {
  password: string
  className?: string
}

export default function PasswordStrengthBar({ password, className }: Props) {
  if (!password) return null

  const { score, label, color } = validatePasswordStrength(password)

  const barColors = [
    'bg-red-400',
    'bg-red-400',
    'bg-yellow-400',
    'bg-blue-400',
    'bg-green-500',
  ]

  return (
    <div className={cn('mt-2', className)}>
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-all duration-300',
              i < score ? barColors[score] : 'bg-gray-200',
            )}
          />
        ))}
      </div>
      <p className={cn('font-body text-xs mt-1', color)}>{label}</p>
    </div>
  )
}
