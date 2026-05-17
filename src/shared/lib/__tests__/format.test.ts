import { describe, it, expect } from 'vitest'
import { formatCurrency, formatDate } from '../format'

describe('formatCurrency', () => {
  it('formats Korean won correctly', () => {
    expect(formatCurrency(50000)).toBe('₩50,000')
  })

  it('handles zero', () => {
    expect(formatCurrency(0)).toBe('₩0')
  })

  it('handles negative amounts', () => {
    expect(formatCurrency(-10000)).toBe('-₩10,000')
  })
})

describe('formatDate', () => {
  it('formats date string to Korean format', () => {
    const result = formatDate('2026-05-17')
    expect(result).toContain('2026')
    expect(result).toContain('05')
    expect(result).toContain('17')
  })
})
