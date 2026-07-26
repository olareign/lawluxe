import { describe, it, expect } from 'vitest'
import {
  validateEmail,
  validatePassword,
  validatePasswordStrength,
  AUTH_ERRORS,
} from '@/lib/auth-errors'

describe('validateEmail', () => {
  it('returns null for a valid email', () => {
    expect(validateEmail('user@example.com')).toBeNull()
  })

  it('returns error for empty string', () => {
    expect(validateEmail('')).toBeTruthy()
  })

  it('returns error for missing @', () => {
    expect(validateEmail('notanemail')).toBeTruthy()
  })

  it('returns error for missing domain', () => {
    expect(validateEmail('user@')).toBeTruthy()
  })

  it('returns error for missing TLD', () => {
    expect(validateEmail('user@domain')).toBeTruthy()
  })

  it('returns null for subdomain emails', () => {
    expect(validateEmail('user@sub.domain.com')).toBeNull()
  })

  it('returns error for whitespace-only input', () => {
    expect(validateEmail('   ')).toBeTruthy()
  })
})

describe('validatePassword', () => {
  it('returns null for valid password (8+ chars)', () => {
    expect(validatePassword('password123')).toBeNull()
  })

  it('returns error for empty password', () => {
    expect(validatePassword('')).toBeTruthy()
  })

  it('returns error for password shorter than 8 chars', () => {
    expect(validatePassword('abc123')).toBe(AUTH_ERRORS.PASSWORD_TOO_SHORT)
  })

  it('returns null for exactly 8 characters', () => {
    expect(validatePassword('abcd1234')).toBeNull()
  })
})

describe('validatePasswordStrength', () => {
  it('returns score 0 for too-short password', () => {
    const result = validatePasswordStrength('abc')
    expect(result.score).toBe(0)
    expect(result.label).toBe('Too short')
  })

  it('returns higher score for complex password', () => {
    const result = validatePasswordStrength('MyP@ssw0rd123!')
    expect(result.score).toBeGreaterThanOrEqual(3)
  })

  it('increases score with uppercase letters', () => {
    const weak   = validatePasswordStrength('password1')
    const strong = validatePasswordStrength('Password1')
    expect(strong.score).toBeGreaterThan(weak.score)
  })

  it('increases score with special characters', () => {
    const base    = validatePasswordStrength('Password1')
    const special = validatePasswordStrength('Password1!')
    expect(special.score).toBeGreaterThan(base.score)
  })

  it('caps score at 4', () => {
    const result = validatePasswordStrength('SuperStr0ng!Password#2024')
    expect(result.score).toBeLessThanOrEqual(4)
  })
})

describe('AUTH_ERRORS constants', () => {
  it('has all required error keys', () => {
    const required = [
      'MISSING_FIELDS',
      'PASSWORD_TOO_SHORT',
      'EMAIL_ALREADY_EXISTS',
      'INVALID_CREDENTIALS',
      'UNVERIFIED_EMAIL',
      'RESET_TOKEN_INVALID',
      'RESET_TOKEN_USED',
      'UNAUTHORISED',
      'SERVER_ERROR',
    ]
    required.forEach((key) => {
      expect(AUTH_ERRORS[key as keyof typeof AUTH_ERRORS]).toBeTruthy()
    })
  })

  it('all values are non-empty strings', () => {
    Object.values(AUTH_ERRORS).forEach((val) => {
      expect(typeof val).toBe('string')
      expect(val.length).toBeGreaterThan(0)
    })
  })
})
