import { describe, it, expect, beforeEach } from 'vitest'
import { useTagStore } from '../tag-store'

beforeEach(() => {
  useTagStore.setState({ tags: {}, customCategories: [] })
  localStorage.clear()
})

describe('useTagStore', () => {
  it('starts with no tags', () => {
    expect(useTagStore.getState().tags).toEqual({})
  })

  it('setTag assigns a tag to a transaction', () => {
    useTagStore.getState().setTag('tx-1', { category: 'food', label: '식비' })
    expect(useTagStore.getState().tags['tx-1']).toEqual({ category: 'food', label: '식비' })
  })

  it('removeTag removes a tag', () => {
    useTagStore.getState().setTag('tx-1', { category: 'food', label: '식비' })
    useTagStore.getState().removeTag('tx-1')
    expect(useTagStore.getState().tags['tx-1']).toBeUndefined()
  })

  it('addCustomCategory appends without duplicates', () => {
    useTagStore.getState().addCustomCategory('커피')
    useTagStore.getState().addCustomCategory('커피')
    useTagStore.getState().addCustomCategory('외식')
    expect(useTagStore.getState().customCategories).toEqual(['커피', '외식'])
  })

  it('clearAll resets everything', () => {
    useTagStore.getState().setTag('tx-1', { category: 'food', label: '식비' })
    useTagStore.getState().addCustomCategory('커피')
    useTagStore.getState().clearAll()
    expect(useTagStore.getState().tags).toEqual({})
    expect(useTagStore.getState().customCategories).toEqual([])
  })
})
