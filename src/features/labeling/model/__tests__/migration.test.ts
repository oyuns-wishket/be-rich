import { describe, it, expect } from 'vitest'
import { migrateTagToLabel, migrateAllTags } from '../migration'

describe('migrateTagToLabel', () => {
  it('maps food tag to variable-expense + food category', () => {
    const label = migrateTagToLabel({ category: 'food', label: '식비' })
    expect(label.flow).toBe('variable-expense')
    expect(label.category).toBe('food')
    expect(label.tags).toEqual(['식비'])
    expect(label.confidence).toBe(0)
    expect(label.source).toBe('user')
  })

  it('maps income tag to regular-income + salary category', () => {
    const label = migrateTagToLabel({ category: 'income', label: '소득' })
    expect(label.flow).toBe('regular-income')
    expect(label.category).toBe('salary')
  })

  it('maps transport tag to variable-expense + transport', () => {
    const label = migrateTagToLabel({ category: 'transport', label: '교통' })
    expect(label.flow).toBe('variable-expense')
    expect(label.category).toBe('transport')
  })

  it('maps subscription tag to fixed-expense + subscription', () => {
    const label = migrateTagToLabel({ category: 'subscription', label: '구독' })
    expect(label.flow).toBe('fixed-expense')
    expect(label.category).toBe('subscription')
  })

  it('maps insurance tag to fixed-expense + insurance', () => {
    const label = migrateTagToLabel({ category: 'insurance', label: '보험' })
    expect(label.flow).toBe('fixed-expense')
    expect(label.category).toBe('insurance')
  })

  it('maps shopping tag to variable-expense + shopping', () => {
    const label = migrateTagToLabel({ category: 'shopping', label: '커스텀라벨' })
    expect(label.flow).toBe('variable-expense')
    expect(label.category).toBe('shopping')
    expect(label.tags).toEqual(['커스텀라벨'])
  })
})

describe('migrateAllTags', () => {
  it('converts all tag entries to labels', () => {
    const tags = {
      'tx-1': { category: 'food' as const, label: '점심' },
      'tx-2': { category: 'income' as const, label: '급여' },
    }
    const labels = migrateAllTags(tags)
    expect(Object.keys(labels)).toHaveLength(2)
    expect(labels['tx-1'].category).toBe('food')
    expect(labels['tx-2'].category).toBe('salary')
  })

  it('returns empty object for empty input', () => {
    expect(migrateAllTags({})).toEqual({})
  })
})
