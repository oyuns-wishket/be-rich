import { describe, it, expect } from 'vitest'
import {
  AILabelRequestSchema,
  AILabelResponseSchema,
} from '../ai-label-types'

describe('AILabelRequestSchema', () => {
  it('parses valid request with all fields', () => {
    const input = {
      transactions: [
        { id: 'card-001', date: '20260515', storeName: '스타벅스 강남점', amount: -5500, organization: '신한카드' },
        { id: 'bank-001', date: '20260501', description: '급여', amount: 3000000, organization: '국민은행' },
      ],
      categories: ['food', 'cafe', 'transport'],
      userCorrections: [
        { storeName: '스타벅스', userCategory: 'cafe', userTags: ['데이트'] },
      ],
    }
    const result = AILabelRequestSchema.parse(input)
    expect(result.transactions).toHaveLength(2)
    expect(result.userCorrections).toHaveLength(1)
  })

  it('allows empty userCorrections', () => {
    const input = {
      transactions: [{ id: 'card-001', date: '20260515', amount: -5500, organization: '신한카드' }],
      categories: ['food'],
      userCorrections: [],
    }
    const result = AILabelRequestSchema.parse(input)
    expect(result.userCorrections).toEqual([])
  })

  it('defaults userCorrections when omitted', () => {
    const input = {
      transactions: [{ id: 'card-001', date: '20260515', amount: -5500, organization: '신한카드' }],
      categories: ['food'],
    }
    const result = AILabelRequestSchema.parse(input)
    expect(result.userCorrections).toEqual([])
  })

  it('rejects missing transactions', () => {
    expect(() => AILabelRequestSchema.parse({ categories: ['food'] })).toThrow()
  })

  it('rejects empty transactions array', () => {
    expect(() => AILabelRequestSchema.parse({ transactions: [], categories: ['food'] })).toThrow()
  })
})

describe('AILabelResponseSchema', () => {
  it('parses valid response', () => {
    const input = {
      labels: [
        { id: 'card-001', flow: 'variable-expense', category: 'cafe', tags: ['카페'], confidence: 0.95 },
        { id: 'bank-001', flow: 'regular-income', category: 'salary', tags: ['급여'], confidence: 0.99 },
      ],
    }
    const result = AILabelResponseSchema.parse(input)
    expect(result.labels).toHaveLength(2)
    expect(result.labels[0].flow).toBe('variable-expense')
  })

  it('rejects invalid flow type', () => {
    const input = {
      labels: [
        { id: 'x', flow: 'invalid-flow', category: 'food', tags: [], confidence: 0.5 },
      ],
    }
    expect(() => AILabelResponseSchema.parse(input)).toThrow()
  })

  it('rejects confidence above 1', () => {
    const input = {
      labels: [
        { id: 'x', flow: 'variable-expense', category: 'food', tags: [], confidence: 1.5 },
      ],
    }
    expect(() => AILabelResponseSchema.parse(input)).toThrow()
  })

  it('rejects confidence below 0', () => {
    const input = {
      labels: [
        { id: 'x', flow: 'variable-expense', category: 'food', tags: [], confidence: -0.1 },
      ],
    }
    expect(() => AILabelResponseSchema.parse(input)).toThrow()
  })

  it('accepts empty labels array', () => {
    const result = AILabelResponseSchema.parse({ labels: [] })
    expect(result.labels).toEqual([])
  })
})
