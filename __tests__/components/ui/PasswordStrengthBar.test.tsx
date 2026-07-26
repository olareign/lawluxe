/**
 * @vitest-environment jsdom
 */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PasswordStrengthBar from '@/components/ui/PasswordStrengthBar'

describe('PasswordStrengthBar', () => {
  it('renders nothing when password is empty', () => {
    const { container } = render(<PasswordStrengthBar password="" />)
    expect(container.firstChild).toBeNull()
  })

  it('renders when password is provided', () => {
    render(<PasswordStrengthBar password="abc" />)
    // Strength label should appear (Too short, Weak, Fair, Good, or Strong)
    expect(screen.getByText(/too short|weak|fair|good|strong/i)).toBeInTheDocument()
  })

  it('shows "Too short" label for very short password', () => {
    render(<PasswordStrengthBar password="ab" />)
    // Score 0 → label "Too short"
    expect(screen.getByText(/too short/i)).toBeInTheDocument()
  })

  it('shows stronger label for complex password', () => {
    render(<PasswordStrengthBar password="MyStr0ng!Pass#99" />)
    const label = screen.getByText(/good|strong/i)
    expect(label).toBeInTheDocument()
  })

  it('renders 4 bar segments', () => {
    const { container } = render(<PasswordStrengthBar password="test" />)
    // 4 bar divs inside the flex container
    const bars = container.querySelectorAll('.h-1\\.5')
    expect(bars.length).toBe(4)
  })

  it('applies custom className', () => {
    const { container } = render(<PasswordStrengthBar password="test" className="custom-class" />)
    expect(container.firstChild).toHaveClass('custom-class')
  })
})
