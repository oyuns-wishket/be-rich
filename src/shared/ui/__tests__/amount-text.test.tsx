import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AmountText } from '../amount-text'

describe('AmountText', () => {
  it('renders formatted positive amount with + prefix', () => {
    render(<AmountText amount={3200000} />)
    expect(screen.getByText('+₩3,200,000')).toBeDefined()
  })

  it('renders formatted negative amount with - prefix', () => {
    render(<AmountText amount={-6500} />)
    expect(screen.getByText('-₩6,500')).toBeDefined()
  })

  it('applies positive color for positive amounts', () => {
    const { container } = render(<AmountText amount={1000} />)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('text-[var(--color-txt-positive)]')
  })

  it('applies negative color for negative amounts', () => {
    const { container } = render(<AmountText amount={-1000} />)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('text-[var(--color-txt-negative)]')
  })

  it('renders zero as ₩0', () => {
    render(<AmountText amount={0} />)
    expect(screen.getByText('₩0')).toBeDefined()
  })
})
