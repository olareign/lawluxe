import { describe, it, expect } from 'vitest'
import { formatPrice, truncate, getInitials, generateSlug, cn } from '@/lib/utils'

describe('formatPrice', () => {
  it('formats zero correctly', () => {
    expect(formatPrice(0)).toBe('₦0')
  })

  it('formats whole numbers', () => {
    expect(formatPrice(1000)).toMatch(/₦1,000|₦1000/) // locale-dependent comma
  })

  it('includes the naira symbol', () => {
    expect(formatPrice(500)).toContain('₦')
  })

  it('formats large numbers', () => {
    const result = formatPrice(1000000)
    expect(result).toContain('₦')
    expect(result).toContain('1')
  })
})

describe('truncate', () => {
  it('returns original string if within limit', () => {
    expect(truncate('hello', 10)).toBe('hello')
  })

  it('truncates long strings', () => {
    const result = truncate('hello world', 5)
    expect(result).toContain('…')
    expect(result.length).toBeLessThan(10)
  })

  it('returns original if exactly at limit', () => {
    expect(truncate('hello', 5)).toBe('hello')
  })
})

describe('getInitials', () => {
  it('returns initials of two-word name', () => {
    expect(getInitials('Amara Johnson')).toBe('AJ')
  })

  it('returns single letter for single name', () => {
    expect(getInitials('Amara')).toBe('A')
  })

  it('uppercases initials', () => {
    expect(getInitials('amara johnson')).toBe('AJ')
  })

  it('returns max 2 characters', () => {
    expect(getInitials('Amara Belle Johnson').length).toBeLessThanOrEqual(2)
  })
})

describe('generateSlug', () => {
  it('lowercases and hyphenates', () => {
    expect(generateSlug('Hello World')).toBe('hello-world')
  })

  it('removes special characters', () => {
    expect(generateSlug('Hello! World@')).toBe('hello-world')
  })

  it('collapses multiple spaces', () => {
    expect(generateSlug('hello   world')).toBe('hello-world')
  })

  it('collapses multiple hyphens', () => {
    expect(generateSlug('hello--world')).toBe('hello-world')
  })

  it('trims whitespace', () => {
    expect(generateSlug('  hello  ')).toBe('hello')
  })
})

describe('cn', () => {
  it('joins class names', () => {
    expect(cn('a', 'b')).toBe('a b')
  })

  it('filters falsy values', () => {
    expect(cn('a', false, undefined, null, 'b')).toBe('a b')
  })

  it('returns empty string for all falsy', () => {
    expect(cn(false, null, undefined)).toBe('')
  })
})
