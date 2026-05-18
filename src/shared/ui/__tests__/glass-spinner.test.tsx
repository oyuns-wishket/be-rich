import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { GlassSpinner } from '../glass-spinner'

describe('GlassSpinner', () => {
  it('renders with accessible label', () => {
    render(<GlassSpinner />)
    expect(screen.getByRole('status')).toBeDefined()
  })

  it('renders 3 dots', () => {
    const { container } = render(<GlassSpinner />)
    const dots = container.querySelectorAll('[class*="animate-bounce"]')
    expect(dots).toHaveLength(3)
  })

  it('applies custom className', () => {
    const { container } = render(<GlassSpinner className="mt-4" />)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('mt-4')
  })

  it('renders with label text when provided', () => {
    render(<GlassSpinner label="불러오는 중..." />)
    expect(screen.getByText('불러오는 중...')).toBeDefined()
  })
})
