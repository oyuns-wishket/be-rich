import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GlassCard } from '../glass-card'

describe('GlassCard', () => {
  it('renders children', () => {
    render(<GlassCard>Hello</GlassCard>)
    expect(screen.getByText('Hello')).toBeDefined()
  })

  it('applies default variant classes', () => {
    const { container } = render(<GlassCard>Content</GlassCard>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('rounded-[18px]')
  })

  it('applies sm variant classes', () => {
    const { container } = render(<GlassCard variant="sm">Content</GlassCard>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('rounded-[14px]')
  })

  it('applies seg variant classes', () => {
    const { container } = render(<GlassCard variant="seg">Content</GlassCard>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('rounded-[12px]')
  })

  it('merges custom className', () => {
    const { container } = render(<GlassCard className="p-8">Content</GlassCard>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('p-8')
  })
})
