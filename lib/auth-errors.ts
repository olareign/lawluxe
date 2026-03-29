// lib/auth-errors.ts
// Single source of truth for all auth-related user-facing messages.
// Never expose internal errors (Supabase messages, stack traces) to the client.

export const AUTH_ERRORS = {
  // Registration
  MISSING_FIELDS:       'Please fill in all required fields.',
  PASSWORD_TOO_SHORT:   'Password must be at least 8 characters.',
  PASSWORDS_MISMATCH:   'Passwords do not match.',
  EMAIL_ALREADY_EXISTS: 'An account with this email already exists.',
  REGISTRATION_FAILED:  'Registration failed. Please try again.',

  // Login
  INVALID_CREDENTIALS:  'Invalid email or password.',
  UNVERIFIED_EMAIL:     'Please verify your email before signing in. Check your inbox or resend the verification email.',
  LOGIN_FAILED:         'Sign in failed. Please try again.',

  // Email verification
  TOKEN_MISSING:        'Verification link is incomplete. Please request a new one.',
  TOKEN_INVALID:        'This verification link is invalid. Please request a new one.',
  TOKEN_EXPIRED:        'This verification link has expired. Links are valid for 24 hours.',
  TOKEN_USED:           'This link has already been used. You can sign in now.',
  VERIFICATION_FAILED:  'Email verification failed. Please try again.',

  // Resend verification
  RESEND_RATE_LIMITED:  'Please wait 60 seconds before requesting another email.',
  RESEND_FAILED:        'Failed to send verification email. Please try again.',

  // Password reset
  RESET_TOKEN_INVALID:  'This reset link is invalid or has expired.',
  RESET_TOKEN_USED:     'This reset link has already been used.',
  RESET_FAILED:         'Password reset failed. Please try again.',
  RESET_SAME_PASSWORD:  'Your new password cannot be the same as your current password.',

  // Account
  CURRENT_PASSWORD_WRONG: 'Current password is incorrect.',
  ACCOUNT_NOT_FOUND:      'Account not found.',
  NOTHING_TO_UPDATE:      'No changes were made.',
  UPDATE_FAILED:          'Failed to save changes. Please try again.',
  DELETE_FAILED:          'Failed to delete account. Please try again.',

  // Generic
  UNAUTHORISED:         'You must be signed in to do that.',
  SERVER_ERROR:         'Something went wrong. Please try again.',
} as const

export const AUTH_SUCCESS = {
  REGISTRATION:         'Account created! Check your email to verify your address.',
  EMAIL_VERIFIED:       'Email verified! You can now sign in.',
  VERIFICATION_SENT:    'Verification email sent. Check your inbox.',
  PASSWORD_RESET_SENT:  'If an account exists for that email, a reset link has been sent.',
  PASSWORD_RESET_DONE:  'Password reset successfully. Redirecting to sign in…',
  PROFILE_SAVED:        'Your changes have been saved.',
  NOTIFICATIONS_SAVED:  'Notification preferences updated.',
} as const

// Validation helpers
export function validateEmail(email: string): string | null {
  if (!email?.trim()) return AUTH_ERRORS.MISSING_FIELDS
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.trim())) return 'Please enter a valid email address.'
  return null
}

export function validatePassword(password: string): string | null {
  if (!password) return AUTH_ERRORS.MISSING_FIELDS
  if (password.length < 8) return AUTH_ERRORS.PASSWORD_TOO_SHORT
  return null
}

export function validatePasswordStrength(password: string): {
  score: number      // 0–4
  label: string      // Weak / Fair / Good / Strong
  color: string      // Tailwind text colour
} {
  let score = 0
  if (password.length >= 8)                     score++
  if (password.length >= 12)                    score++
  if (/[A-Z]/.test(password))                   score++
  if (/[0-9]/.test(password))                   score++
  if (/[^A-Za-z0-9]/.test(password))            score++

  const levels = [
    { label: 'Too short', color: 'text-red-500'    },
    { label: 'Weak',      color: 'text-red-400'    },
    { label: 'Fair',      color: 'text-yellow-500' },
    { label: 'Good',      color: 'text-blue-500'   },
    { label: 'Strong',    color: 'text-green-500'  },
  ]

  const capped = Math.min(score, 4)
  return { score: capped, label: levels[capped].label, color: levels[capped].color }
}
