// components/ui/Input.tsx
import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:  string
  error?:  string
  helper?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helper, className, id, ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block font-body text-sm font-medium text-brand-navy mb-1.5">
          {label}
          {props.required && <span className="text-status-error ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        aria-required={props.required}
        aria-describedby={error ? `${id}-error` : helper ? `${id}-helper` : undefined}
        className={cn(
          'w-full px-4 py-3 rounded-md bg-white border font-body text-sm text-brand-navy placeholder:text-gray-400 transition-shadow duration-150 focus:outline-none focus:shadow-gold-glow disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed',
          error ? 'border-status-error focus:border-status-error' : 'border-gray-200 focus:border-brand-gold',
          className,
        )}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 font-body text-xs text-status-error" role="alert">
          {error}
        </p>
      )}
      {helper && !error && (
        <p id={`${id}-helper`} className="mt-1.5 font-body text-xs text-gray-400">
          {helper}
        </p>
      )}
    </div>
  ),
)

Input.displayName = 'Input'
export default Input
